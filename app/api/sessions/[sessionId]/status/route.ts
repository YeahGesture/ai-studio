import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;
    const id = parseInt(sessionId);

    // Get session info
    const sessionResult = await sql`
      SELECT * FROM collaboration_sessions WHERE id = ${id}
    `;

    if (sessionResult.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }

    const session = sessionResult.rows[0];

    // Get all agents
    const agentsResult = await sql`SELECT * FROM agents ORDER BY id`;
    const allAgents = agentsResult.rows;

    // Get session messages to determine which agents have worked
    const messagesResult = await sql`
      SELECT agent_id, message, created_at
      FROM session_messages
      WHERE session_id = ${id}
      ORDER BY created_at DESC
    `;

    const messages = messagesResult.rows;

    // Determine agent status based on session state and messages
    const agents = allAgents.map((agent: any) => {
      const agentMessages = messages.filter((m: any) => m.agent_id === agent.id);
      const hasWorked = agentMessages.length > 0;
      const lastMessage = agentMessages[0];

      let status: 'idle' | 'thinking' | 'working' | 'complete' = 'idle';
      let currentTask = '';

      if (session.status === 'active') {
        if (hasWorked) {
          // If agent has messages, they're complete
          status = 'complete';
          currentTask = 'Completed their work';
        } else {
          // Check if this agent should be working based on order
          // CEO (id 1), Designer (id 2), Frontend (id 3), Backend (id 7)
          const workOrder = [1, 2, 3, 7];
          const agentIndex = workOrder.indexOf(agent.id);

          if (agentIndex >= 0) {
            const previousAgents = workOrder.slice(0, agentIndex);
            const allPreviousComplete = previousAgents.every(prevId =>
              messages.some((m: any) => m.agent_id === prevId)
            );

            if (allPreviousComplete) {
              status = 'working';
              currentTask = `Working on ${session.project_title || 'the project'}...`;
            } else {
              status = 'thinking';
              currentTask = 'Waiting for other agents...';
            }
          }
        }
      } else if (session.status === 'completed') {
        status = hasWorked ? 'complete' : 'idle';
      }

      return {
        id: agent.id,
        name: agent.name,
        role: agent.role,
        status,
        currentTask,
        progress: status === 'working' ? 50 : status === 'complete' ? 100 : 0,
      };
    });

    return NextResponse.json({
      success: true,
      session: {
        id: session.id,
        title: session.project_title,
        status: session.status,
      },
      agents,
    });
  } catch (error) {
    console.error('Session status error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
