import { NextResponse } from 'next/server';
import { runAutonomous } from '@/lib/agents/autonomous-orchestrator';
import { createProject } from '@/lib/agents/orchestrator';

export async function POST(request: Request) {
  try {
    const { title, description } = await request.json();

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }

    // Create project in database
    const projectId = await createProject(title, description);

    // Run autonomous mode (agents will create actual code)
    const result = await runAutonomous(projectId, title, description);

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
      message: 'Agents completed the work and created a PR for review!',
      agent_outputs: result.agent_outputs,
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
