import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { saveAgentLearning } from '@/lib/agents/memory';

export async function POST(request: Request) {
  try {
    const { projectId, prUrl, prNumber, status, feedbackSummary, detailedFeedback } = await request.json();

    if (!projectId || !prUrl || !status) {
      return NextResponse.json(
        { error: 'projectId, prUrl, and status are required' },
        { status: 400 }
      );
    }

    // Save PR feedback
    const result = await sql`
      INSERT INTO pr_feedback (project_id, pr_url, pr_number, status, feedback_summary, detailed_feedback)
      VALUES (${projectId}, ${prUrl}, ${prNumber || null}, ${status}, ${feedbackSummary || null}, ${detailedFeedback || null})
      RETURNING id
    `;

    const feedbackId = result.rows[0].id;

    // Extract learnings from the feedback
    await extractLearningsFromFeedback(
      projectId,
      status,
      feedbackSummary || '',
      detailedFeedback || ''
    );

    return NextResponse.json({
      success: true,
      feedbackId,
      message: 'PR feedback saved and learnings extracted',
    });
  } catch (error) {
    console.error('PR feedback error:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (projectId) {
      // Get feedback for specific project
      const result = await sql`
        SELECT * FROM pr_feedback
        WHERE project_id = ${projectId}
        ORDER BY created_at DESC
      `;

      return NextResponse.json({
        success: true,
        feedback: result.rows,
      });
    } else {
      // Get all recent feedback
      const result = await sql`
        SELECT pf.*, p.description as project_description
        FROM pr_feedback pf
        LEFT JOIN projects p ON pf.project_id = p.id
        ORDER BY pf.created_at DESC
        LIMIT 20
      `;

      return NextResponse.json({
        success: true,
        feedback: result.rows,
      });
    }
  } catch (error) {
    console.error('Get PR feedback error:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}

/**
 * Extract learnings from PR feedback
 */
async function extractLearningsFromFeedback(
  projectId: number,
  status: string,
  feedbackSummary: string,
  detailedFeedback: string
): Promise<void> {
  const feedbackText = `${feedbackSummary} ${detailedFeedback}`.toLowerCase();

  // Get the project to understand context
  const projectResult = await sql`
    SELECT * FROM projects WHERE id = ${projectId}
  `;
  const project = projectResult.rows[0];

  // Determine which agents to teach based on feedback content
  const agents = await sql`SELECT * FROM agents ORDER BY id`;

  for (const agent of agents.rows) {
    const agentId = agent.id;
    const agentName = agent.name.toLowerCase();

    // CEO learnings - strategic and project management
    if (agentName.includes('ceo')) {
      if (status === 'approved' || status === 'merged') {
        await saveAgentLearning(
          agentId,
          'success',
          `Project: ${project.description}`,
          'This type of project structure and approach was approved',
          1.3
        );
      }

      if (feedbackText.includes('scope') || feedbackText.includes('requirement')) {
        await saveAgentLearning(
          agentId,
          'correction',
          `PR feedback on: ${project.description}`,
          'Need to be more careful about scope and requirements clarity',
          1.5
        );
      }

      if (feedbackText.includes('timeline') || feedbackText.includes('deadline')) {
        await saveAgentLearning(
          agentId,
          'pattern',
          `Feedback: ${feedbackSummary}`,
          'User is sensitive to timeline and delivery expectations',
          1.2
        );
      }
    }

    // Designer learnings - UI/UX feedback
    if (agentName.includes('designer')) {
      if (feedbackText.includes('color') || feedbackText.includes('palette')) {
        await saveAgentLearning(
          agentId,
          'preference',
          `PR feedback: ${feedbackSummary}`,
          'User has specific color palette preferences - check past projects',
          1.4
        );
      }

      if (feedbackText.includes('spacing') || feedbackText.includes('padding') || feedbackText.includes('margin')) {
        await saveAgentLearning(
          agentId,
          'correction',
          `Design feedback on: ${project.description}`,
          'Pay more attention to spacing and layout consistency',
          1.3
        );
      }

      if (feedbackText.includes('mobile') || feedbackText.includes('responsive')) {
        await saveAgentLearning(
          agentId,
          'pattern',
          `Feedback: ${feedbackSummary}`,
          'User prioritizes mobile-first and responsive design',
          1.5
        );
      }

      if (feedbackText.includes('accessibility') || feedbackText.includes('a11y')) {
        await saveAgentLearning(
          agentId,
          'preference',
          'Accessibility feedback',
          'User expects strong accessibility standards in all designs',
          1.6
        );
      }

      if (status === 'approved' && (feedbackText.includes('design') || feedbackText.includes('ui'))) {
        await saveAgentLearning(
          agentId,
          'success',
          `Design approved for: ${project.description}`,
          'This design approach and visual style was well-received',
          1.3
        );
      }
    }

    // Engineer learnings - code quality and implementation
    if (agentName.includes('engineer')) {
      if (feedbackText.includes('comment') || feedbackText.includes('documentation')) {
        await saveAgentLearning(
          agentId,
          'correction',
          `Code feedback: ${feedbackSummary}`,
          'User wants more comments and documentation in code',
          1.5
        );
      }

      if (feedbackText.includes('test') || feedbackText.includes('testing')) {
        await saveAgentLearning(
          agentId,
          'pattern',
          'Testing feedback',
          'User expects comprehensive tests with implementations',
          1.6
        );
      }

      if (feedbackText.includes('typescript') || feedbackText.includes('type')) {
        await saveAgentLearning(
          agentId,
          'preference',
          'TypeScript feedback',
          'User prefers strong typing and proper TypeScript usage',
          1.4
        );
      }

      if (feedbackText.includes('performance') || feedbackText.includes('optimize')) {
        await saveAgentLearning(
          agentId,
          'pattern',
          `Performance feedback: ${feedbackSummary}`,
          'User is performance-conscious - optimize early',
          1.5
        );
      }

      if (feedbackText.includes('component') || feedbackText.includes('reusable')) {
        await saveAgentLearning(
          agentId,
          'preference',
          'Component structure feedback',
          'User prefers well-structured, reusable components',
          1.3
        );
      }

      if (feedbackText.includes('dependency') || feedbackText.includes('library')) {
        await saveAgentLearning(
          agentId,
          'correction',
          `Dependency feedback: ${feedbackSummary}`,
          'Be more thoughtful about dependency choices',
          1.4
        );
      }

      if (status === 'approved' && !feedbackText.includes('but')) {
        await saveAgentLearning(
          agentId,
          'success',
          `Code approved for: ${project.description}`,
          'This implementation approach and code structure worked well',
          1.3
        );
      }
    }
  }
}
