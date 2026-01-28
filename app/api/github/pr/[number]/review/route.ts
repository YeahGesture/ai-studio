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

    // Special case: If action is 'merge', skip approval and merge directly
    if (action === 'merge') {
      try {
        const { data: pr } = await octokit.pulls.get({
          owner: REPO_OWNER,
          repo: REPO_NAME,
          pull_number: prNumber,
        });

        if (!pr.mergeable) {
          return NextResponse.json({
            success: false,
            error: 'PR is not mergeable. There may be conflicts or checks pending.',
          }, { status: 400 });
        }

        // Merge the PR directly (no approval needed for your own PR)
        const { data: merge } = await octokit.pulls.merge({
          owner: REPO_OWNER,
          repo: REPO_NAME,
          pull_number: prNumber,
          commit_title: `Merge PR #${prNumber}: ${pr.title}`,
          commit_message: feedback || 'Merged via AI Studio - autonomous team changes approved',
          merge_method: 'squash', // or 'merge' or 'rebase'
        });

        return NextResponse.json({
          success: true,
          merged: true,
          sha: merge.sha,
          message: `PR #${prNumber} merged successfully!`,
        });
      } catch (mergeError: any) {
        console.error('Merge error:', mergeError);
        return NextResponse.json({
          success: false,
          error: `Failed to merge: ${mergeError.message}`,
        }, { status: 500 });
      }
    }

    // action: 'approve' | 'request_changes' | 'comment'
    const event = action === 'approve'
      ? 'APPROVE'
      : action === 'request_changes'
      ? 'REQUEST_CHANGES'
      : 'COMMENT';

    // Submit review
    try {
      const { data: review } = await octokit.pulls.createReview({
        owner: REPO_OWNER,
        repo: REPO_NAME,
        pull_number: prNumber,
        body: feedback || (action === 'approve' ? 'Approved via AI Studio' : 'Changes requested via AI Studio'),
        event: event as any,
      });

      // If approved and mergeable, return mergeable status
      if (action === 'approve') {
        const { data: pr } = await octokit.pulls.get({
          owner: REPO_OWNER,
          repo: REPO_NAME,
          pull_number: prNumber,
        });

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
    } catch (reviewError: any) {
      // Handle the "can't approve your own PR" error
      if (reviewError.message?.includes('own pull request')) {
        return NextResponse.json({
          success: false,
          error: 'Cannot approve your own PR. Use the "Merge Directly" button instead, or approve from a different GitHub account.',
          canMergeDirectly: true,
        }, { status: 400 });
      }
      throw reviewError;
    }
  } catch (error: any) {
    console.error('GitHub review error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
