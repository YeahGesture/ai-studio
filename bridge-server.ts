/**
 * Bridge Server - Allows AI Studio agents to read/write files on the local computer
 *
 * Run this server locally: npx tsx bridge-server.ts
 * The AI Studio app connects to this server to give agents access to your actual files.
 */

import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';

const PORT = 3001;
const API_KEY = process.env.BRIDGE_API_KEY || 'ai-studio-73ca840cf7b030dad909631ffb8e5dd3';

// Base directory for file operations (your ai-studio project root)
const BASE_DIR = process.cwd();

interface RequestBody {
  path: string;
  content?: string;
}

function sendJSON(res: http.ServerResponse, status: number, data: any) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, x-api-key'
  });
  res.end(JSON.stringify(data));
}

function validateApiKey(req: http.IncomingMessage): boolean {
  const key = req.headers['x-api-key'];
  return key === API_KEY;
}

function resolvePath(relativePath: string): string {
  // Resolve relative to BASE_DIR, prevent path traversal
  const resolved = path.resolve(BASE_DIR, relativePath);
  if (!resolved.startsWith(BASE_DIR)) {
    throw new Error('Path traversal not allowed');
  }
  return resolved;
}

async function handleRead(body: RequestBody): Promise<{ success: boolean; content?: string; path?: string; error?: string }> {
  try {
    const fullPath = resolvePath(body.path);
    const content = fs.readFileSync(fullPath, 'utf-8');
    return { success: true, content, path: body.path };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

async function handleWrite(body: RequestBody): Promise<{ success: boolean; path?: string; size?: number; error?: string }> {
  try {
    if (!body.content) {
      return { success: false, error: 'No content provided' };
    }
    const fullPath = resolvePath(body.path);

    // Create directories if needed
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(fullPath, body.content, 'utf-8');
    const stats = fs.statSync(fullPath);

    console.log(`✅ Wrote ${stats.size} bytes to ${body.path}`);
    return { success: true, path: body.path, size: stats.size };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

async function handleList(body: RequestBody): Promise<{ success: boolean; path?: string; files?: any[]; error?: string }> {
  try {
    const fullPath = resolvePath(body.path || '.');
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

    return { success: true, path: body.path || '.', files };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

const server = http.createServer(async (req, res) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-api-key'
    });
    res.end();
    return;
  }

  // Only accept POST
  if (req.method !== 'POST') {
    sendJSON(res, 405, { success: false, error: 'Method not allowed' });
    return;
  }

  // Validate API key
  if (!validateApiKey(req)) {
    sendJSON(res, 401, { success: false, error: 'Invalid API key' });
    return;
  }

  // Parse body
  let body = '';
  req.on('data', chunk => { body += chunk; });

  req.on('end', async () => {
    try {
      const data: RequestBody = JSON.parse(body || '{}');
      const url = req.url || '';

      let result;
      if (url.includes('/api/files/read')) {
        result = await handleRead(data);
      } else if (url.includes('/api/files/write')) {
        result = await handleWrite(data);
      } else if (url.includes('/api/files/list')) {
        result = await handleList(data);
      } else {
        result = { success: false, error: 'Unknown endpoint' };
      }

      sendJSON(res, result.success ? 200 : 400, result);
    } catch (error) {
      sendJSON(res, 500, { success: false, error: String(error) });
    }
  });
});

server.listen(PORT, () => {
  console.log(`
🌉 AI Studio Bridge Server running on http://localhost:${PORT}

This server allows your AI agents to read and write files on your computer.
Base directory: ${BASE_DIR}

Endpoints:
  POST /api/files/read   - Read a file
  POST /api/files/write  - Write a file
  POST /api/files/list   - List directory contents

Keep this terminal open while using AI Studio in autonomous mode.
Press Ctrl+C to stop.
`);
});
