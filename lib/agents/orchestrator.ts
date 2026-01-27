import Anthropic from '@anthropic-ai/sdk';
import { sql } from '@vercel/postgres';
import { AGENT_PROMPTS } from './prompts';
import { buildMemoryContext, extractLearningsFromConversation } from './memory';
import { buildPRFeedbackContext } from './feedback-context';
import { readFile, listFiles } from '../tools/file-operations';
import { checkCostLimits, logUsage, estimateTokens } from '../cost-control';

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

/**
 * Tools available to chat agents (read-only for safety)
 */
const CHAT_TOOLS: Anthropic.Tool[] = [
  {
    name: 'read_file',
    description:
      'Read the contents of a file from the workspace. Use this to understand existing code before making suggestions.',
    input_schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description:
            'File path relative to project root (e.g., "app/page.tsx")',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'list_files',
    description:
      'List files and directories in a given directory. Use this to explore the codebase structure.',
    input_schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Directory path relative to project root (e.g., "app")',
        },
      },
      required: ['path'],
    },
  },
];

/**
 * Execute a tool call for chat agents
 */
async function executeChatTool(
  toolName: string,
  toolInput: any
): Promise<string> {
  try {
    switch (toolName) {
      case 'read_file': {
        const result = await readFile(toolInput.path);
        if (result.success) {
          return `File content:\n\n${result.content}`;
        } else {
          return `Error reading file: ${result.error}`;
        }
      }

      case 'list_files': {
        const result = await listFiles(toolInput.path);
        if (result.success) {
          return `Files in ${toolInput.path}:\n${result.files?.join('\n')}`;
        } else {
          return `Error listing files: ${result.error}`;
        }
      }

      default:
        return 'Unknown tool';
    }
  } catch (error) {
    return `Tool execution error: ${String(error)}`;
  }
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
    'Backend Engineer': AGENT_PROMPTS.backend,
    'Research Lead': AGENT_PROMPTS.research_lead,
    'Data Analyst': AGENT_PROMPTS.data_analyst,
    'Market Researcher': AGENT_PROMPTS.market_researcher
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

  // Check cost limits before making API call
  const estimatedInput = estimateTokens(systemPrompt) + allMessages.reduce((sum, m) => {
    const content = typeof m.content === 'string' ? m.content : JSON.stringify(m.content);
    return sum + estimateTokens(content);
  }, 0);

  const costCheck = await checkCostLimits(estimatedInput, 4000);
  if (!costCheck.allowed) {
    console.error('❌ Cost limit reached:', costCheck.reason);
    throw new Error(`Cost limit reached: ${costCheck.reason}`);
  }

  if (costCheck.currentDailyCost && costCheck.currentDailyCost > 150) {
    console.warn(`⚠️ High daily cost: $${costCheck.currentDailyCost.toFixed(2)}`);
  }

  // Tool use loop - allow agents to read files
  let continueLoop = true;
  let loopCount = 0;
  const maxLoops = 10; // Limit to prevent infinite loops
  let finalResponse = '';
  let totalInputTokens = 0;
  let totalOutputTokens = 0;

  while (continueLoop && loopCount < maxLoops) {
    loopCount++;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system: systemPrompt,
      messages: allMessages as Anthropic.MessageParam[],
      tools: CHAT_TOOLS,
    });

    // Track token usage
    totalInputTokens += response.usage.input_tokens;
    totalOutputTokens += response.usage.output_tokens;

    // Check stop reason
    if (response.stop_reason === 'end_turn') {
      // Agent is done
      const textContent = response.content.find((c) => c.type === 'text');
      finalResponse = textContent && textContent.type === 'text' ? textContent.text : '';
      continueLoop = false;
    } else if (response.stop_reason === 'tool_use') {
      // Execute tools and continue
      const toolResults: Anthropic.MessageParam[] = [];

      for (const content of response.content) {
        if (content.type === 'tool_use') {
          console.log(`🔧 ${agent.name} using tool: ${content.name}`);

          const result = await executeChatTool(content.name, content.input);

          toolResults.push({
            role: 'user',
            content: [
              {
                type: 'tool_result',
                tool_use_id: content.id,
                content: result,
              },
            ],
          });
        }
      }

      // Add assistant message and tool results to continue conversation
      allMessages.push({
        role: 'assistant',
        content: response.content,
      });

      allMessages.push(...toolResults);
    } else {
      // Unexpected stop reason
      const textContent = response.content.find((c) => c.type === 'text');
      finalResponse = textContent && textContent.type === 'text' ? textContent.text : '';
      continueLoop = false;
    }
  }

  // Log usage for cost tracking
  await logUsage(
    projectId || null,
    agent.id,
    'claude-sonnet-4-20250514',
    totalInputTokens,
    totalOutputTokens
  );

  console.log(`📊 Tokens: ${totalInputTokens} in, ${totalOutputTokens} out (${totalInputTokens + totalOutputTokens} total)`);

  // Extract and save learnings if memory is enabled
  if (useMemory) {
    try {
      await extractLearningsFromConversation(agent.id, agent.name, prompt, finalResponse);
    } catch (error) {
      console.error('Error extracting learnings:', error);
      // Don't fail the request if learning extraction fails
    }
  }

  return finalResponse;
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