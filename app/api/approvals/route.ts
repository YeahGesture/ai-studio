import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

// GET: List all pending approvals for a project
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: 'projectId is required' },
        { status: 400 }
      );
    }

    const result = await sql`
      SELECT
        pa.*,
        a.name as agent_name,
        a.role as agent_role,
        p.title as project_title
      FROM pending_approvals pa
      JOIN agents a ON pa.agent_id = a.id
      JOIN projects p ON pa.project_id = p.id
      WHERE pa.project_id = ${parseInt(projectId)}
        AND pa.status = 'pending'
      ORDER BY pa.created_at DESC
    `;

    return NextResponse.json({
      success: true,
      approvals: result.rows,
    });
  } catch (error) {
    console.error('Get approvals error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
