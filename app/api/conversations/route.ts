import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (projectId) {
      // Get conversations for a specific project
      const result = await sql`
        SELECT
          c.*,
          a.name as agent_name,
          a.role as agent_role
        FROM conversations c
        LEFT JOIN agents a ON c.from_agent_id = a.id
        WHERE c.project_id = ${projectId}
        ORDER BY c.created_at ASC
      `;

      return NextResponse.json({
        success: true,
        conversations: result.rows,
      });
    } else {
      // Get all projects with their latest conversation
      const result = await sql`
        SELECT
          p.*,
          (
            SELECT COUNT(*)
            FROM conversations c
            WHERE c.project_id = p.id
          ) as message_count,
          (
            SELECT c.message
            FROM conversations c
            WHERE c.project_id = p.id
            ORDER BY c.created_at DESC
            LIMIT 1
          ) as last_message,
          (
            SELECT c.created_at
            FROM conversations c
            WHERE c.project_id = p.id
            ORDER BY c.created_at DESC
            LIMIT 1
          ) as last_message_at
        FROM projects p
        ORDER BY p.created_at DESC
        LIMIT 50
      `;

      return NextResponse.json({
        success: true,
        projects: result.rows,
      });
    }
  } catch (error) {
    console.error('Conversations error:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}
