import Anthropic from '@anthropic-ai/sdk';
import { sql } from '@vercel/postgres';
import { AGENT_PROMPTS } from './prompts';
import { buildMemoryContext, extractLearningsFromConversation } from './memory';
import { buildPRFeedbackContext } from './feedback-context';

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