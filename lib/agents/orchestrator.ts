import Anthropic from '@anthropic-ai/sdk';
import { sql } from '@vercel/postgres';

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

export async function callAgent(
  agent: Agent,
  prompt: string,
  conversationHistory: Message[] = []
): Promise<string> {
  const systemPrompt = `You are ${agent.name}, the ${agent.role}.

Your expertise: ${agent.expertise}

Your background: ${agent.backstory}

You are part of an AI Studio team. Work collaboratively and professionally. Be concise but thorough.`;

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
    max_tokens: 2000,
    system: systemPrompt,
    messages: messages as Anthropic.MessageParam[],
  });

  const content = response.content[0];
  return content.type === 'text' ? content.text : '';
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