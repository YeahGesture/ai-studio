import { NextResponse } from 'next/server';
import { runAutonomous } from '@/lib/agents/autonomous-orchestrator';
import { createProject } from '@/lib/agents/orchestrator';

export async function POST(request: Request) {
  try {
    const { title, description, mode = 'manual' } = await request.json();

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }

    // Create project in database
    const projectId = await createProject(title, description);

    // Run autonomous mode (agents will create actual code)
    const result = await runAutonomous(projectId, title, description, mode);

    if (!result.success) {
      return NextResponse.json({
        success: false,
        error: result.error,
        changes: result.changes,
        agent_outputs: result.agent_outputs,
      });
    }

    return NextResponse.json({
      success: true,
      projectId,
      pr_url: result.pr_url,
      pr_number: result.pr_number,
      changes: result.changes,
      message: result.needsApproval
        ? 'Changes ready for approval!'
        : 'Agents completed the work and created a PR for review!',
      agent_outputs: result.agent_outputs,
      needsApproval: result.needsApproval,
      approvalId: result.approvalId,
      approvalType: result.approvalType,
    });
  } catch (error) {
    console.error('Autonomous mode error:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}
