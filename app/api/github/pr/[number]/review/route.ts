import { NextResponse } from 'next/server';
import { Octokit } from '@octokit/rest';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

const REPO_OWNER = 'YeahGesture';
const REPO_NAME = 'ai-studio';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ number: string }> }
) {
  try {
    const { number } = await params;
    const prNumber = parseInt(number);
    const { action, feedback } = await request.json();

    // action: 'approve' | 'request_changes' | 'comment'
    const event = action === 'approve'
      ? 'APPROVE'
      : action === 'request_changes'
      ? 'REQUEST_CHANGES'
      : 'COMMENT';

    // Submit review
    const { data: review } = await octokit.pulls.createReview({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      pull_number: prNumber,
      body: feedback || (action === 'approve' ? 'Approved via AI Studio' : 'Changes requested via AI Studio'),
      event: event as any,
    });

    // If approved and mergeable, optionally merge
    if (action === 'approve') {
      const { data: pr } = await octokit.pulls.get({
        owner: REPO_OWNER,
        repo: REPO_NAME,
        pull_number: prNumber,
      });

      // We don't auto-merge, but return mergeable status
      return NextResponse.json({
        success: true,
        review,
        mergeable: pr.mergeable,
        message: 'PR approved successfully',
      });
    }

    return NextResponse.json({
      success: true,
      review,
      message: action === 'request_changes'
        ? 'Changes requested successfully'
        : 'Comment added successfully',
    });
  } catch (error) {
    console.error('GitHub review error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
