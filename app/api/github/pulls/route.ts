import { NextResponse } from 'next/server';
import { Octokit } from '@octokit/rest';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

export async function GET() {
  try {
    const { data } = await octokit.pulls.list({
      owner: 'YeahGesture',
      repo: 'ai-studio',
      state: 'open',
      per_page: 50,
    });

    // Filter for AI Studio PRs
    const aiStudioPRs = data.filter((pr) =>
      pr.head.ref.startsWith('ai-studio/')
    );

    return NextResponse.json({ success: true, pulls: aiStudioPRs });
  } catch (error) {
    console.error('GitHub API error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
