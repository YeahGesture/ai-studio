import { Octokit } from '@octokit/rest';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
  request: {
    timeout: 60000
  }
});

const REPO_OWNER = 'YeahGesture';
const REPO_NAME = 'ai-studio';

interface FileToCommit {
  path: string;
  content: string;
}

export async function commitFilesToBranch(
  branchName: string,
  files: FileToCommit[],
  commitMessage: string
): Promise<string> {
  try {
    const mainBranch = await octokit.repos.getBranch({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      branch: 'main'
    });

    const mainSha = mainBranch.data.commit.sha;

    await octokit.git.createRef({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      ref: `refs/heads/${branchName}`,
      sha: mainSha
    });

    const baseTree = mainBranch.data.commit.commit.tree.sha;

    const tree = await octokit.git.createTree({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      base_tree: baseTree,
      tree: files.map(file => ({
        path: file.path,
        mode: '100644' as const,
        type: 'blob' as const,
        content: file.content
      }))
    });

    const commit = await octokit.git.createCommit({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      message: commitMessage,
      tree: tree.data.sha,
      parents: [mainSha]
    });

    await octokit.git.updateRef({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      ref: `heads/${branchName}`,
      sha: commit.data.sha
    });

    return branchName;
  } catch (error: any) {
    if (error.status === 422) {
      console.log('Branch already exists, updating it');
      const branchRef = await octokit.git.getRef({
        owner: REPO_OWNER,
        repo: REPO_NAME,
        ref: `heads/${branchName}`
      });
      
      const baseTree = branchRef.data.object.sha;
      
      const tree = await octokit.git.createTree({
        owner: REPO_OWNER,
        repo: REPO_NAME,
        tree: files.map(file => ({
          path: file.path,
          mode: '100644' as const,
          type: 'blob' as const,
          content: file.content
        }))
      });

      const commit = await octokit.git.createCommit({
        owner: REPO_OWNER,
        repo: REPO_NAME,
        message: commitMessage,
        tree: tree.data.sha,
        parents: [baseTree]
      });

      await octokit.git.updateRef({
        owner: REPO_OWNER,
        repo: REPO_NAME,
        ref: `heads/${branchName}`,
        sha: commit.data.sha
      });
      
      return branchName;
    }
    throw error;
  }
}

export async function createPullRequest(
  branchName: string,
  title: string,
  description: string
): Promise<string> {
  const pr = await octokit.pulls.create({
    owner: REPO_OWNER,
    repo: REPO_NAME,
    title,
    head: branchName,
    base: 'main',
    body: description
  });

  return pr.data.html_url;
}