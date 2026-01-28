import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const WORKSPACE_ROOT = process.cwd();

interface GitResult {
  success: boolean;
  output?: string;
  error?: string;
}

/**
 * Execute a git command safely
 */
async function runGitCommand(command: string): Promise<GitResult> {
  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd: WORKSPACE_ROOT,
      maxBuffer: 1024 * 1024 * 10, // 10MB buffer
    });

    return {
      success: true,
      output: stdout || stderr,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || String(error),
    };
  }
}

/**
 * Create a new branch for the project
 */
export async function createBranch(
  projectId: number,
  featureName: string
): Promise<GitResult> {
  // Sanitize feature name
  const sanitized = featureName
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 30); // Shorter to avoid issues

  const branchName = `ai-studio/project-${projectId}/${sanitized}`;

  // Try to fetch, but don't fail if network unavailable
  await runGitCommand('git fetch origin main 2>/dev/null || true');

  // First try from origin/main, then fall back to local main
  let result = await runGitCommand(
    `git checkout -b ${branchName} origin/main 2>/dev/null`
  );

  if (!result.success) {
    // Try from local main branch
    result = await runGitCommand(
      `git checkout -b ${branchName} main`
    );
  }

  if (!result.success) {
    // Branch might already exist, try to check it out
    result = await runGitCommand(`git checkout ${branchName}`);
  }

  if (!result.success) {
    // Last resort: just create from current HEAD
    result = await runGitCommand(`git checkout -b ${branchName}`);
  }

  return result;
}

/**
 * Stage specific files
 */
export async function stageFiles(files: string[]): Promise<GitResult> {
  if (files.length === 0) {
    return { success: true, output: 'No files to stage' };
  }

  const fileList = files.map(f => `"${f}"`).join(' ');
  return await runGitCommand(`git add ${fileList}`);
}

/**
 * Commit staged changes
 */
export async function commitChanges(message: string): Promise<GitResult> {
  const escapedMessage = message.replace(/"/g, '\\"');

  return await runGitCommand(`git commit -m "${escapedMessage}

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"`);
}

/**
 * Push branch to remote
 */
export async function pushBranch(branchName: string): Promise<GitResult> {
  return await runGitCommand(`git push -u origin ${branchName}`);
}

/**
 * Get current branch name
 */
export async function getCurrentBranch(): Promise<string | null> {
  const result = await runGitCommand('git branch --show-current');
  return result.success ? result.output?.trim() || null : null;
}

/**
 * Get git status
 */
export async function getStatus(): Promise<GitResult> {
  return await runGitCommand('git status --short');
}

/**
 * Get list of modified files
 */
export async function getModifiedFiles(): Promise<string[]> {
  const result = await runGitCommand('git status --short');

  if (!result.success || !result.output) {
    return [];
  }

  return result.output
    .split('\n')
    .filter(line => line.trim())
    .map(line => line.substring(3).trim());
}
