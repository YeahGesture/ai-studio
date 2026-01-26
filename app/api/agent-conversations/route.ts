import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

/**
 * Get conversation history for a specific agent (1:1 conversations)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const agentName = searchParams.get('agentName');

    if (!agentName) {
      return NextResponse.json(
        { error: 'agentName is required' },
        { status: 400 }
      );
    }

    // Get agent ID from name
    const agentResult = await sql`
      SELECT id FROM agents WHERE name = ${agentName}
    `;

    if (agentResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    const agentId = agentResult.rows[0].id;

    // Get all projects where this agent participated
    const projectsResult = await sql`
      WITH agent_projects AS (
        SELECT
          p.id,
          p.title,
          p.description,
          p.created_at,
          COUNT(c.id) as message_count,
          MAX(c.created_at) as last_message_at
        FROM projects p
        INNER JOIN conversations c ON c.project_id = p.id
        WHERE c.from_agent_id = ${agentId}
        GROUP BY p.id, p.title, p.description, p.created_at
      )
      SELECT
        ap.*,
        (
          SELECT c.message
          FROM conversations c
          WHERE c.project_id = ap.id
          AND c.from_agent_id = ${agentId}
          ORDER BY c.created_at DESC
          LIMIT 1
        ) as last_message
      FROM agent_projects ap
      ORDER BY ap.last_message_at DESC
      LIMIT 20
    `;

    // Get the most recent active conversation for this agent
    const recentResult = await sql`
      SELECT project_id, created_at
      FROM conversations
      WHERE from_agent_id = ${agentId}
      ORDER BY created_at DESC
      LIMIT 1
    `;

    const mostRecentProjectId = recentResult.rows.length > 0
      ? recentResult.rows[0].project_id
      : null;

    return NextResponse.json({
      success: true,
      projects: projectsResult.rows,
      mostRecentProjectId,
      agentName,
    });

  } catch (error) {
    console.error('Agent conversations error:', error);
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 });
  }
}
