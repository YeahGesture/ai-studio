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

export async function callAgent(
  agent: Agent,
  prompt: string,
  conversationHistory: Message[] = [],
  useMemory: boolean = true
): Promise<string> {
  const agentPrompt = getAgentPrompt(agent.name);

  // Build memory context if enabled
  let memoryContext = '';
  let prFeedbackContext = '';
  if (useMemory) {
    memoryContext = await buildMemoryContext(agent.id, agent.name);
    prFeedbackContext = await buildPRFeedbackContext(agent.name);
  }

  const systemPrompt = `You are ${agent.name}, the ${agent.role}.

Your expertise: ${agent.expertise}

Your background: ${agent.backstory}

${agentPrompt}

You are part of an AI Studio team. Work collaboratively and professionally.${memoryContext ? '\n\n' + memoryContext : ''}${prFeedbackContext ? '\n\n' + prFeedbackContext : ''}`;

  const messages: Anthropic.MessageParam[] = [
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
    messages: messages as Anthropic.MessageParam[],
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