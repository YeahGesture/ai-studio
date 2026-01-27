import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

// GET: Get approval details
export async function GET(
  request: Request,
  { params }: { params: Promise<{ approvalId: string }> }
) {
  try {
    const { approvalId } = await params;

    const result = await sql`
      SELECT
        pa.*,
        a.name as agent_name,
        a.role as agent_role,
        p.title as project_title,
        p.description as project_description
      FROM pending_approvals pa
      JOIN agents a ON pa.agent_id = a.id
      JOIN projects p ON pa.project_id = p.id
      WHERE pa.id = ${parseInt(approvalId)}
    `;

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Approval not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      approval: result.rows[0],
    });
  } catch (error) {
    console.error('Get approval error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

// PATCH: Approve or reject
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ approvalId: string }> }
) {
  try {
    const { approvalId } = await params;
    const body = await request.json();
    const { action, feedback } = body; // action: 'approve' | 'reject'

    if (!action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { success: false, error: 'Invalid action' },
        { status: 400 }
      );
    }

    const status = action === 'approve' ? 'approved' : 'rejected';

    await sql`
      UPDATE pending_approvals
      SET
        status = ${status},
        resolved_at = NOW()
      WHERE id = ${parseInt(approvalId)}
    `;

    // If feedback provided, could save to agent_learnings or comments table
    if (feedback) {
      console.log('User feedback:', feedback);
      // TODO: Save feedback for agent learning
    }

    return NextResponse.json({
      success: true,
      message: `Approval ${status}`,
    });
  } catch (error) {
    console.error('Update approval error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
