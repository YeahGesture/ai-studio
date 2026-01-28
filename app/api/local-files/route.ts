/**
 * Local File Operations API
 *
 * This API route runs on YOUR computer as part of the Next.js dev server.
 * No bridge server needed - it just uses Node.js fs directly.
 */

import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';

// Base directory is the ai-studio project root
const BASE_DIR = process.cwd();

function resolvePath(relativePath: string): string {
  const resolved = path.resolve(BASE_DIR, relativePath);
  // Prevent path traversal attacks
  if (!resolved.startsWith(BASE_DIR)) {
    throw new Error('Path traversal not allowed');
  }
  return resolved;
}

export async function POST(request: NextRequest) {
  try {
    const { action, path: filePath, content } = await request.json();

    switch (action) {
      case 'read': {
        const fullPath = resolvePath(filePath);
        const fileContent = fs.readFileSync(fullPath, 'utf-8');
        return NextResponse.json({ success: true, content: fileContent, path: filePath });
      }

      case 'write': {
        const fullPath = resolvePath(filePath);
        // Create directories if needed
        const dir = path.dirname(fullPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(fullPath, content, 'utf-8');
        const stats = fs.statSync(fullPath);
        console.log(`✅ Wrote ${stats.size} bytes to ${filePath}`);
        return NextResponse.json({ success: true, path: filePath, size: stats.size });
      }

      case 'list': {
        const fullPath = resolvePath(filePath || '.');
        const entries = fs.readdirSync(fullPath, { withFileTypes: true });
        const files = entries.map(entry => {
          const entryPath = path.join(fullPath, entry.name);
          const stats = fs.statSync(entryPath);
          return {
            name: entry.name,
            type: entry.isDirectory() ? 'directory' : 'file',
            size: stats.size
          };
        });
        return NextResponse.json({ success: true, path: filePath || '.', files });
      }

      default:
        return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Local file operation failed:', error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
