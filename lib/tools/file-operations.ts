import fs from 'fs/promises';
import path from 'path';

const WORKSPACE_ROOT = process.cwd();
const ALLOWED_DIRS = ['app', 'components', 'lib', 'styles', 'public', 'docs'];

/**
 * Validate that a file path is safe to operate on
 */
function validatePath(filePath: string): boolean {
  const resolvedPath = path.resolve(WORKSPACE_ROOT, filePath);

  // Must be within workspace
  if (!resolvedPath.startsWith(WORKSPACE_ROOT)) {
    return false;
  }

  // Must be in allowed directories
  const relativePath = path.relative(WORKSPACE_ROOT, resolvedPath);
  const firstDir = relativePath.split(path.sep)[0];

  if (!ALLOWED_DIRS.includes(firstDir)) {
    return false;
  }

  // Block sensitive files
  const blockedPatterns = [
    '.env',
    'node_modules',
    '.git',
    'package-lock.json',
    '.next',
  ];

  for (const pattern of blockedPatterns) {
    if (relativePath.includes(pattern)) {
      return false;
    }
  }

  return true;
}

/**
 * Read a file from the workspace
 */
export async function readFile(filePath: string): Promise<{ success: boolean; content?: string; error?: string }> {
  try {
    if (!validatePath(filePath)) {
      return { success: false, error: 'Invalid or unsafe file path' };
    }

    const fullPath = path.resolve(WORKSPACE_ROOT, filePath);
    const content = await fs.readFile(fullPath, 'utf-8');

    return { success: true, content };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

/**
 * Write content to a file (creates if doesn't exist)
 */
export async function writeFile(
  filePath: string,
  content: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!validatePath(filePath)) {
      return { success: false, error: 'Invalid or unsafe file path' };
    }

    const fullPath = path.resolve(WORKSPACE_ROOT, filePath);

    // Create directory if it doesn't exist
    const dir = path.dirname(fullPath);
    await fs.mkdir(dir, { recursive: true });

    await fs.writeFile(fullPath, content, 'utf-8');

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

/**
 * List files in a directory
 */
export async function listFiles(dirPath: string): Promise<{ success: boolean; files?: string[]; error?: string }> {
  try {
    if (!validatePath(dirPath)) {
      return { success: false, error: 'Invalid or unsafe directory path' };
    }

    const fullPath = path.resolve(WORKSPACE_ROOT, dirPath);
    const entries = await fs.readdir(fullPath, { withFileTypes: true });

    const files = entries.map(entry => ({
      name: entry.name,
      isDirectory: entry.isDirectory(),
    }));

    return { success: true, files: files.map(f => f.name) };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

/**
 * Check if a file exists
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    if (!validatePath(filePath)) {
      return false;
    }

    const fullPath = path.resolve(WORKSPACE_ROOT, filePath);
    await fs.access(fullPath);
    return true;
  } catch {
    return false;
  }
}
