import { NextResponse } from 'next/server';
import { getAgentLearnings, getRecentConversations, getRecentProjects } from '@/lib/agents/memory';
import { getAgents } from '@/lib/agents/orchestrator';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const agentIdParam = searchParams.get('agentId');

    const agents = await getAgents();

    if (agentIdParam) {
      // Get memory for specific agent
      const agentId = parseInt(agentIdParam);
      const agent = agents.find(a => a.id === agentId);

      if (!agent) {
        return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
      }

      const learnings = await getAgentLearnings(agentId);
      const conversations = await getRecentConversations(agentId, 10);

      return NextResponse.json({
        agent: agent.name,
        learnings,
        recentConversations: conversations,
      });
    } else {
      // Get memory summary for all agents
      const allMemory = await Promise.all(
        agents.map(async (agent) => {
          const learnings = await getAgentLearnings(agent.id);
          return {
            agentId: agent.id,
            agentName: agent.name,
            learningCount: learnings.length,
            topLearnings: learnings.slice(0, 3),
          };
        })
      );

      const recentProjects = await getRecentProjects(5);

      return NextResponse.json({
        agents: allMemory,
        recentProjects,
      });
    }
  } catch (error) {
    console.error('Agent memory error:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}
