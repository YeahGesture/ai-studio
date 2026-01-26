import { Octokit } from '@octokit/rest';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

const REPO_OWNER = 'YeahGesture';
const REPO_NAME = 'ai-studio';

interface CreatePRParams {
  title: string;
  body: string;
  head: string; // branch name
  base?: string; // default: main
}

interface PRResult {
  success: boolean;
  pr_url?: string;
  pr_number?: number;
  error?: string;
}

/**
 * Create a pull request on GitHub
 */
export async function createPullRequest(params: CreatePRParams): Promise<PRResult> {
  try {
    const { data } = await octokit.pulls.create({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      title: params.title,
      body: params.body,
      head: params.head,
      base: params.base || 'main',
    });

    return {
      success: true,
      pr_url: data.html_url,
      pr_number: data.number,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || String(error),
    };
  }
}

/**
 * Generate a comprehensive PR description
 */
export function generatePRDescription(
  projectDescription: string,
  changedFiles: string[],
  agentSummaries: { agent: string; summary: string }[]
): string {
  let description = `## 🤖 AI Studio Autonomous PR\n\n`;
  description += `**Project**: ${projectDescription}\n\n`;

  description += `## 📝 Changes Made\n\n`;
  description += `This PR was created autonomously by the AI Studio team:\n\n`;

  agentSummaries.forEach(({ agent, summary }) => {
    description += `### ${agent}\n${summary}\n\n`;
  });

  description += `## 📂 Files Changed\n\n`;
  changedFiles.forEach(file => {
    description += `- \`${file}\`\n`;
  });

  description += `\n## ✅ Review Checklist\n\n`;
  description += `- [ ] Code quality meets standards\n`;
  description += `- [ ] No security vulnerabilities introduced\n`;
  description += `- [ ] Changes match requirements\n`;
  description += `- [ ] Ready to merge\n\n`;

  description += `---\n\n`;
  description += `🤖 Generated with [AI Studio](https://github.com/YeahGesture/ai-studio)\n`;

  return description;
}
