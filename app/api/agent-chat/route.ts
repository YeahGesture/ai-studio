import { NextResponse } from 'next/server';
import { getAgents, callAgent, saveConversation } from '@/lib/agents/orchestrator';

/**
 * Endpoint for 1:1 conversations with individual agents
 * Maintains full memory and conversation history
 */
export async function POST(request: Request) {
  try {
    const { agentName, message, projectId } = await request.json();

    if (!agentName || !message || !projectId) {
      return NextResponse.json(
        { error: 'agentName, message, and projectId are required' },
        { status: 400 }
      );
    }

    const agents = await getAgents();
    const agent = agents.find(a => a.name === agentName);

    if (!agent) {
      return NextResponse.json(
        { error: `Agent "${agentName}" not found` },
        { status: 404 }
      );
    }

    console.log(`\n💬 1:1 Chat with ${agentName} (Project ${projectId})`);
    console.log(`🧠 Loading full memory and conversation history...`);

    // Save user message
    await saveConversation(projectId, null as any, agent.id, message);

    // Call agent with FULL memory and conversation history
    const response = await callAgent(
      agent,
      message,
      [], // conversation history loaded from projectId
      true, // useMemory - loads learnings, materials, and past conversations
      projectId // Loads full conversation history for this project
    );

    // Save agent response
    await saveConversation(projectId, agent.id, null, response);

    console.log(`✓ ${agentName} responded with full context\n`);

    return NextResponse.json({
      success: true,
      response,
      agentName,
    });

  } catch (error) {
    console.error('Agent chat error:', error);
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 });
  }
}
