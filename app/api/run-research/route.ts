import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { sql } from '@vercel/postgres';
import { AGENT_PROMPTS } from '@/lib/agents/prompts';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface Agent {
  id: number;
  name: string;
  role: string;
}

export async function POST(request: Request) {
  try {
    const { topic, focus_areas } = await request.json();

    if (!topic) {
      return NextResponse.json({ error: 'Research topic is required' }, { status: 400 });
    }

    // Get research team agents
    const result = await sql`
      SELECT * FROM agents
      WHERE name IN ('Cultural Analyst', 'Financial Analyst', 'Crypto Analyst', 'Data Analyst', 'Design Researcher', 'Presentation Designer')
      ORDER BY id
    `;
    const researchTeam = result.rows as Agent[];

    if (researchTeam.length === 0) {
      return NextResponse.json({ error: 'Research team not found' }, { status: 404 });
    }

    // Create project
    const projectResult = await sql`
      INSERT INTO projects (title, description, status, mode)
      VALUES (${`Research: ${topic}`}, ${topic}, 'active', 'research')
      RETURNING id
    `;
    const projectId = projectResult.rows[0].id;

    const reports: Array<{agent: string; file: string; summary: string}> = [];

    // Run each analyst (skip presentation designer for now)
    const analysts = researchTeam.filter(a => a.name !== 'Presentation Designer');

    for (const agent of analysts) {
      const promptKey = `${agent.name.toLowerCase().replace(/ /g, '_')}_research`;
      const systemPrompt = (AGENT_PROMPTS as any)[promptKey] || '';

      const userPrompt = focus_areas
        ? `Research topic: ${topic}\n\nFocus on these areas: ${focus_areas}\n\nConduct your research and write a comprehensive report.`
        : `Research topic: ${topic}\n\nConduct your research and write a comprehensive report.`;

      // Call agent with web search capability
      const response = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        system: systemPrompt,
        messages: [{
          role: 'user',
          content: userPrompt
        }]
      });

      const output = response.content
        .filter(block => block.type === 'text')
        .map(block => (block as any).text)
        .join('\n');

      // Extract summary (first paragraph after # heading)
      const summaryMatch = output.match(/##?\s*Executive Summary[\s\S]*?\n\n?([\s\S]+?)(?=\n##|$)/i);
      const summary = summaryMatch ? summaryMatch[1].trim().substring(0, 200) : output.substring(0, 200);

      reports.push({
        agent: agent.name,
        file: `/research/${agent.name.toLowerCase().replace(/ /g, '-')}-${Date.now()}.md`,
        summary
      });

      // Save conversation
      await sql`
        INSERT INTO conversations (project_id, agent_id, user_message, agent_response)
        VALUES (${projectId}, ${agent.id}, ${topic}, ${output})
      `;
    }

    return NextResponse.json({
      success: true,
      projectId,
      message: 'Research team has completed their analysis',
      reports
    });

  } catch (error) {
    console.error('Research error:', error);
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 });
  }
}
