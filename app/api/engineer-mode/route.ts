import { NextResponse } from 'next/server';
import { runAutonomous } from '@/lib/agents/autonomous-orchestrator';
import { createProject } from '@/lib/agents/orchestrator';

/**
 * Engineer Mode - Like Claude Code, but for your AI engineers
 * They can actually write code, commit, and create PRs
 */
export async function POST(request: Request) {
  try {
    const { task, agentName = 'Frontend Engineer', mode = 'manual' } = await request.json();

    if (!task) {
      return NextResponse.json(
        { error: 'Task description is required' },
        { status: 400 }
      );
    }

    // Create project
    const projectId = await createProject(
      `Engineer Mode: ${task.substring(0, 50)}`,
      task
    );

    // Run in autonomous mode with the selected engineer leading
    const result = await runAutonomous(
      projectId,
      `Engineer Mode Task`,
      `${agentName} should lead this task:\n\n${task}`,
      mode
    );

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
        ? 'Engineer has prepared changes for your approval!'
        : 'Engineer completed the task and created a PR!',
      agent_outputs: result.agent_outputs,
      needsApproval: result.needsApproval,
      approvalId: result.approvalId,
    });
  } catch (error) {
    console.error('Engineer mode error:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}
