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
    const { merge_method } = await request.json();

    // Merge the PR
    const { data } = await octokit.pulls.merge({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      pull_number: prNumber,
      merge_method: merge_method || 'squash', // squash, merge, or rebase
    });

    return NextResponse.json({
      success: true,
      merged: data.merged,
      message: data.message,
    });
  } catch (error: any) {
    console.error('GitHub merge error:', error);
    return NextResponse.json(
      { success: false, error: error.message || String(error) },
      { status: 500 }
    );
  }
}
