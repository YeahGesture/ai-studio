import Anthropic from '@anthropic-ai/sdk';
import { sql } from '@vercel/postgres';
import { AGENT_PROMPTS } from './prompts';
import { buildMemoryContext, extractLearningsFromConversation } from './memory';
import { buildPRFeedbackContext } from './feedback-context';
import { readFile, writeFile, listFiles } from '../tools/file-operations';

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
  throw new Error('ANTHROPIC_API_KEY is not set in environment variables');
}

const anthropic = new Anthropic({
  apiKey: apiKey,
});

interface Agent {
  id: number;
  name: string;
  role: string;
  expertise: string;
  backstory: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export async function getAgents(): Promise<Agent[]> {
  const result = await sql`SELECT * FROM agents ORDER BY id`;
  return result.rows as Agent[];
}

function getAgentPrompt(agentName: string): string {
  const promptMap: Record<string, string> = {
    'CEO': AGENT_PROMPTS.ceo,
    'Lead Designer': AGENT_PROMPTS.designer,
    'Frontend Engineer': AGENT_PROMPTS.engineer,
    'Backend Engineer': AGENT_PROMPTS.backend
  };
  return promptMap[agentName] || '';
}

/**
 * Get conversation history for a project formatted for the agent
 */
export async function getProjectConversationHistory(projectId: number): Promise<Message[]> {
  const result = await sql`
    SELECT
      c.*,
      a.name as agent_name
    FROM conversations c
    LEFT JOIN agents a ON c.from_agent_id = a.id
    WHERE c.project_id = ${projectId}
    ORDER BY c.created_at ASC
  `;

  // Convert to Message format for Claude API
  const messages: Message[] = [];
  for (const conv of result.rows) {
    // Group consecutive messages from same role
    const role: 'user' | 'assistant' = conv.from_agent_id === null ? 'user' : 'assistant';
    messages.push({
      role,
      content: conv.message
    });
  }

  return messages;
}

export async function callAgent(
  agent: Agent,
  prompt: string,
  conversationHistory: Message[] = [],
  useMemory: boolean = true,
  projectId?: number
): Promise<string> {
  const agentPrompt = getAgentPrompt(agent.name);

  // Build memory context if enabled
  let memoryContext = '';
  let prFeedbackContext = '';
  let projectContext = '';

  if (useMemory) {
    memoryContext = await buildMemoryContext(agent.id, agent.name);
    prFeedbackContext = await buildPRFeedbackContext(agent.name);

    // Add project-specific context if we have a projectId
    if (projectId) {
      const projectHistory = await getProjectConversationHistory(projectId);
      if (projectHistory.length > 0) {
        projectContext = '\n## Current Project Conversation History\n\n';
        projectContext += 'You have ongoing context from this project conversation. ';
        projectContext += 'Reference previous discussions naturally and build upon them. ';
        projectContext += 'The full conversation history is provided in the messages below.\n';
      }
    }
  }

  const systemPrompt = `You are ${agent.name}, the ${agent.role}.

Your expertise: ${agent.expertise}

Your background: ${agent.backstory}

${agentPrompt}

You are part of an AI Studio team. Work collaboratively and professionally.

IMPORTANT: You have memory and context. When you see conversation history:
- Reference previous discussions naturally ("As we discussed earlier...")
- Build upon past ideas and decisions
- Show continuity and growth in your thinking
- Remember user preferences and project details
- Be consistent with your previous recommendations${memoryContext ? '\n\n' + memoryContext : ''}${prFeedbackContext ? '\n\n' + prFeedbackContext : ''}${projectContext}`;

  // Combine project history with any additional conversation history
  let allMessages: Anthropic.MessageParam[] = [];

  if (projectId && useMemory) {
    const projectHistory = await getProjectConversationHistory(projectId);
    allMessages = projectHistory.map(m => ({
      role: m.role,
      content: m.content
    }));
  }

  // Add any additional conversation history passed in
  allMessages = [
    ...allMessages,
    ...conversationHistory.map(m => ({
      role: m.role,
      content: m.content
    })),
    {
      role: 'user',
      content: prompt
    }
  ];

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4000,
    system: systemPrompt,
    messages: allMessages as Anthropic.MessageParam[],
  });

  const content = response.content[0];
  const agentResponse = content.type === 'text' ? content.text : '';

  // Extract and save learnings if memory is enabled
  if (useMemory) {
    try {
      await extractLearningsFromConversation(agent.id, agent.name, prompt, agentResponse);
    } catch (error) {
      console.error('Error extracting learnings:', error);
      // Don't fail the request if learning extraction fails
    }
  }

  return agentResponse;
}

export async function saveConversation(
  projectId: number,
  fromAgentId: number,
  toAgentId: number | null,
  message: string
) {
  await sql`
    INSERT INTO conversations (project_id, from_agent_id, to_agent_id, message)
    VALUES (${projectId}, ${fromAgentId}, ${toAgentId}, ${message})
  `;
}

export async function createProject(title: string, description: string) {
  const result = await sql`
    INSERT INTO projects (title, description, status, mode)
    VALUES (${title}, ${description}, 'active', 'guided')
    RETURNING id
  `;
  return result.rows[0].id;
}

/**
 * Tools for agents to actually modify files
 */
const AGENT_TOOLS: Anthropic.Tool[] = [
  {
    name: 'read_file',
    description: 'Read the contents of a file. Use this to understand existing code before making changes.',
    input_schema: {
      type: 'object' as const,
      properties: {
        path: {
          type: 'string',
          description: 'File path relative to project root (e.g., "app/page.tsx")',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'write_file',
    description: 'Create or overwrite a file. Use this to implement your changes.',
    input_schema: {
      type: 'object' as const,
      properties: {
        path: {
          type: 'string',
          description: 'File path relative to project root',
        },
        content: {
          type: 'string',
          description: 'Complete file content to write',
        },
      },
      required: ['path', 'content'],
    },
  },
  {
    name: 'list_files',
    description: 'List files in a directory. Use this to explore the codebase.',
    input_schema: {
      type: 'object' as const,
      properties: {
        path: {
          type: 'string',
          description: 'Directory path relative to project root',
        },
      },
      required: ['path'],
    },
  },
];

/**
 * Execute a tool call
 */
async function executeTool(toolName: string, toolInput: Record<string, string>): Promise<string> {
  switch (toolName) {
    case 'read_file': {
      const result = await readFile(toolInput.path);
      return result.success ? result.content || '' : `Error: ${result.error}`;
    }
    case 'write_file': {
      const result = await writeFile(toolInput.path, toolInput.content);
      return result.success ? `✅ Wrote ${toolInput.path}` : `Error: ${result.error}`;
    }
    case 'list_files': {
      const result = await listFiles(toolInput.path);
      return result.success ? result.files?.join('\n') || '' : `Error: ${result.error}`;
    }
    default:
      return 'Unknown tool';
  }
}

/**
 * Call an agent WITH TOOLS - they can actually read/write files
 */
export async function callAgentWithTools(
  agent: Agent,
  prompt: string,
  projectId?: number
): Promise<{ response: string; filesModified: string[] }> {
  const agentPrompt = getAgentPrompt(agent.name);
  const memoryContext = await buildMemoryContext(agent.id, agent.name);

  const systemPrompt = `You are ${agent.name}, the ${agent.role}.
Your expertise: ${agent.expertise}
Your background: ${agent.backstory}

${agentPrompt}

You have access to tools to READ and WRITE files. USE THEM.
- When asked to build something, actually create the files
- When asked to fix something, read the file first, then write the fix
- Don't just describe what you would do - DO IT

${memoryContext}`;

  const messages: Anthropic.MessageParam[] = [{ role: 'user', content: prompt }];
  const filesModified: string[] = [];
  let finalResponse = '';
  let iterations = 0;
  const maxIterations = 10;

  while (iterations < maxIterations) {
    iterations++;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system: systemPrompt,
      tools: AGENT_TOOLS,
      messages,
    });

    // Check if we're done
    if (response.stop_reason === 'end_turn') {
      const textBlock = response.content.find(c => c.type === 'text');
      finalResponse = textBlock && textBlock.type === 'text' ? textBlock.text : '';
      break;
    }

    // Handle tool use
    if (response.stop_reason === 'tool_use') {
      // Add assistant's response to messages
      messages.push({ role: 'assistant', content: response.content });

      // Execute each tool and collect results
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type === 'tool_use') {
          console.log(`🔧 ${agent.name} using: ${block.name}`);
          const result = await executeTool(block.name, block.input as Record<string, string>);

          if (block.name === 'write_file') {
            filesModified.push((block.input as Record<string, string>).path);
          }

          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: result,
          });
        }
      }

      // Add tool results
      messages.push({ role: 'user', content: toolResults });
    } else {
      // Unexpected stop reason
      break;
    }
  }

  return { response: finalResponse, filesModified };
}