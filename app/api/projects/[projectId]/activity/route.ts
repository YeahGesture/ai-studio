import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

// GET: Get recent activities for a project
export async function GET(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');

    const result = await sql`
      SELECT
        a.*,
        ag.name as agent_name,
        ag.role as agent_role
      FROM agent_activities a
      JOIN agents ag ON a.agent_id = ag.id
      WHERE a.project_id = ${parseInt(projectId)}
      ORDER BY a.created_at DESC
      LIMIT ${limit}
    `;

    return NextResponse.json({
      success: true,
      activities: result.rows,
    });
  } catch (error) {
    console.error('Get activities error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
