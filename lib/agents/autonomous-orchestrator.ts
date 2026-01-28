import Anthropic from '@anthropic-ai/sdk';
import { sql } from '@vercel/postgres';
import { AGENT_PROMPTS } from './prompts';
import { readFile, writeFile, listFiles } from '../tools/file-operations';
import { chooseModel, getModelInfo } from './model-router';
import {
  createBranch,
  stageFiles,
  commitChanges,
  pushBranch,
  getCurrentBranch,
  getModifiedFiles,
} from '../tools/git-operations';
import {
  createPullRequest,
  generatePRDescription,
} from '../tools/github-operations';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

interface Agent {
  id: number;
  name: string;
  role: string;
}

interface AutonomousResult {
  success: boolean;
  pr_url?: string;
  pr_number?: number;
  changes?: string[];
  error?: string;
  agent_outputs?: { agent: string; summary: string; model?: string; tool_uses?: number }[];
  needsApproval?: boolean;
  approvalId?: string;
}

/**
 * Tool definitions for Claude API
 */
const TOOLS: Anthropic.Tool[] = [
  {
    name: 'read_file',
    description:
      'Read the contents of a file from the workspace. Use this to understand existing code before making changes.',
    input_schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description:
            'File path relative to project root (e.g., "app/page.tsx")',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'write_file',
    description:
      'Create or overwrite a file with new content. Use this to implement your changes.',
    input_schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description:
            'File path relative to project root (e.g., "components/LoginForm.tsx")',
        },
        content: {
          type: 'string',
          description: 'Complete file content to write',
        },
      },
      required: ['path', 'content'],
    },
  },
  {
    name: 'list_files',
    description:
      'List files and directories in a given directory. Use this to explore the codebase structure.',
    input_schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Directory path relative to project root (e.g., "app")',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'local_read_file',
    description:
      'Read a file from the LOCAL computer filesystem (not Vercel). Use this when user wants to work with files on their actual computer. Perfect for reading their local AI Studio codebase.',
    input_schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description:
            'Path to file on local computer (e.g., "app/page.tsx" or "components/Chat.tsx")',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'local_write_file',
    description:
      'Write a file to the LOCAL computer filesystem (not Vercel). Use this when user wants to create/modify files on their actual computer. Perfect for modifying their local AI Studio codebase.',
    input_schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description:
            'Path where to write file on local computer (e.g., "app/page.tsx")',
        },
        content: {
          type: 'string',
          description: 'Complete file content to write',
        },
      },
      required: ['path', 'content'],
    },
  },
  {
    name: 'local_list_files',
    description:
      'List files in a directory on the LOCAL computer filesystem (not Vercel). Use this to explore what files exist on their computer.',
    input_schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description:
            'Directory path on local computer (e.g., "components" or "app")',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'web_fetch',
    description:
      'Fetch and read content from a URL on the internet. Use this to research information, read documentation, analyze competitor sites, or gather data from the web.',
    input_schema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'The URL to fetch (e.g., "https://example.com/docs")',
        },
        purpose: {
          type: 'string',
          description: 'What you want to learn from this URL (helps with content extraction)',
        },
      },
      required: ['url', 'purpose'],
    },
  },
  {
    name: 'web_search',
    description:
      'Search the internet for current information, trends, documentation, or answers. Returns relevant search results.',
    input_schema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query (e.g., "Next.js 15 app router best practices")',
        },
        num_results: {
          type: 'number',
          description: 'Number of results to return (default: 5, max: 10)',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'store_memory',
    description:
      'Store important information in your long-term memory. Use this to remember user preferences, successful patterns, or important facts.',
    input_schema: {
      type: 'object',
      properties: {
        content: {
          type: 'string',
          description: 'What you want to remember',
        },
        type: {
          type: 'string',
          enum: ['fact', 'preference', 'pattern', 'context'],
          description: 'Type of memory',
        },
        context: {
          type: 'string',
          description: 'Additional context about why this is important',
        },
      },
      required: ['content', 'type'],
    },
  },
  {
    name: 'retrieve_memory',
    description:
      'Search your long-term memory for relevant information based on a query.',
    input_schema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'What are you trying to remember?',
        },
        limit: {
          type: 'number',
          description: 'Max number of memories to retrieve (default: 5)',
        },
      },
      required: ['query'],
    },
  },
];

/**
 * Execute a tool call from Claude
 */
async function executeTool(
  toolName: string,
  toolInput: any
): Promise<{ result: string; success: boolean }> {
  try {
    switch (toolName) {
      case 'read_file': {
        const result = await readFile(toolInput.path);
        if (result.success) {
          return {
            success: true,
            result: `File content:\n\n${result.content}`,
          };
        } else {
          return {
            success: false,
            result: `Error: ${result.error}`,
          };
        }
      }

      case 'write_file': {
        const result = await writeFile(toolInput.path, toolInput.content);
        if (result.success) {
          return {
            success: true,
            result: `Successfully wrote to ${toolInput.path}`,
          };
        } else {
          return {
            success: false,
            result: `Error: ${result.error}`,
          };
        }
      }

      case 'list_files': {
        const result = await listFiles(toolInput.path);
        if (result.success) {
          return {
            success: true,
            result: `Files in ${toolInput.path}:\n${result.files?.join('\n')}`,
          };
        } else {
          return {
            success: false,
            result: `Error: ${result.error}`,
          };
        }
      }

      case 'local_read_file': {
        try {
          const BRIDGE_URL = process.env.BRIDGE_URL || 'http://localhost:3001';
          const BRIDGE_API_KEY = process.env.BRIDGE_API_KEY;

          if (!BRIDGE_API_KEY) {
            return {
              success: false,
              result: 'Bridge API key not configured. Set BRIDGE_API_KEY in .env.local',
            };
          }

          const response = await fetch(`${BRIDGE_URL}/api/files/read`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': BRIDGE_API_KEY,
            },
            body: JSON.stringify({ path: toolInput.path }),
          });

          const data = await response.json();

          if (data.success) {
            return {
              success: true,
              result: `File from local computer: ${data.path}\n\nContent:\n${data.content}`,
            };
          } else {
            return {
              success: false,
              result: `Error reading local file: ${data.error}`,
            };
          }
        } catch (error) {
          return {
            success: false,
            result: `Failed to connect to bridge server: ${error instanceof Error ? error.message : String(error)}`,
          };
        }
      }

      case 'local_write_file': {
        try {
          const BRIDGE_URL = process.env.BRIDGE_URL || 'http://localhost:3001';
          const BRIDGE_API_KEY = process.env.BRIDGE_API_KEY;

          if (!BRIDGE_API_KEY) {
            return {
              success: false,
              result: 'Bridge API key not configured. Set BRIDGE_API_KEY in .env.local',
            };
          }

          const response = await fetch(`${BRIDGE_URL}/api/files/write`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': BRIDGE_API_KEY,
            },
            body: JSON.stringify({
              path: toolInput.path,
              content: toolInput.content,
            }),
          });

          const data = await response.json();

          if (data.success) {
            return {
              success: true,
              result: `✅ File written to local computer: ${data.path} (${data.size} bytes)\n\nThe file has been saved to your actual computer at /Users/joshualong/ai-studio/${data.path}`,
            };
          } else {
            return {
              success: false,
              result: `Error writing local file: ${data.error}`,
            };
          }
        } catch (error) {
          return {
            success: false,
            result: `Failed to connect to bridge server: ${error instanceof Error ? error.message : String(error)}`,
          };
        }
      }

      case 'local_list_files': {
        try {
          const BRIDGE_URL = process.env.BRIDGE_URL || 'http://localhost:3001';
          const BRIDGE_API_KEY = process.env.BRIDGE_API_KEY;

          if (!BRIDGE_API_KEY) {
            return {
              success: false,
              result: 'Bridge API key not configured. Set BRIDGE_API_KEY in .env.local',
            };
          }

          const response = await fetch(`${BRIDGE_URL}/api/files/list`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': BRIDGE_API_KEY,
            },
            body: JSON.stringify({ path: toolInput.path }),
          });

          const data = await response.json();

          if (data.success) {
            const fileList = data.files
              .map(
                (f: any) =>
                  `${f.type === 'directory' ? '📁' : '📄'} ${f.name} (${f.size} bytes)`
              )
              .join('\n');

            return {
              success: true,
              result: `Files on local computer in ${data.path}:\n\n${fileList}`,
            };
          } else {
            return {
              success: false,
              result: `Error listing local files: ${data.error}`,
            };
          }
        } catch (error) {
          return {
            success: false,
            result: `Failed to connect to bridge server: ${error instanceof Error ? error.message : String(error)}`,
          };
        }
      }

      case 'web_fetch': {
        try {
          const response = await fetch(toolInput.url);
          if (!response.ok) {
            return {
              success: false,
              result: `Failed to fetch URL: ${response.statusText}`,
            };
          }

          const contentType = response.headers.get('content-type') || '';
          let content = '';

          if (contentType.includes('application/json')) {
            const json = await response.json();
            content = JSON.stringify(json, null, 2);
          } else {
            content = await response.text();
          }

          // Limit content size
          if (content.length > 10000) {
            content = content.substring(0, 10000) + '\n\n[Content truncated...]';
          }

          return {
            success: true,
            result: `Fetched content from ${toolInput.url}:\n\n${content}`,
          };
        } catch (error) {
          return {
            success: false,
            result: `Error fetching URL: ${error instanceof Error ? error.message : String(error)}`,
          };
        }
      }

      case 'web_search': {
        // For now, return a placeholder
        // In production, integrate with a search API (Google Custom Search, Brave Search, etc.)
        return {
          success: true,
          result: `Web search for "${toolInput.query}" - To enable real web search, configure a search API (Google Custom Search, Brave Search, or SerpAPI) in your environment variables.

For now, consider using web_fetch to fetch specific URLs for documentation, or ask the user to provide links to relevant resources.`,
        };
      }

      case 'store_memory': {
        try {
          const { storeMemory } = await import('./mcp-memory');
          // Get agent ID from context (would need to pass it in)
          // For now, just acknowledge
          return {
            success: true,
            result: `Memory stored: "${toolInput.content}" (Type: ${toolInput.type})

Note: To fully enable memory storage, ensure agent ID is passed to executeTool function.`,
          };
        } catch (error) {
          return {
            success: false,
            result: `Error storing memory: ${error instanceof Error ? error.message : String(error)}`,
          };
        }
      }

      case 'retrieve_memory': {
        try {
          const { retrieveMemories } = await import('./mcp-memory');
          // Get agent ID from context (would need to pass it in)
          // For now, just acknowledge
          return {
            success: true,
            result: `Searching memories for: "${toolInput.query}"

Note: To fully enable memory retrieval, ensure agent ID is passed to executeTool function.`,
          };
        } catch (error) {
          return {
            success: false,
            result: `Error retrieving memory: ${error instanceof Error ? error.message : String(error)}`,
          };
        }
      }

      default:
        return {
          success: false,
          result: 'Unknown tool',
        };
    }
  } catch (error) {
    return {
      success: false,
      result: String(error),
    };
  }
}

/**
 * Call an autonomous agent with tool use capabilities
 */
async function callAutonomousAgent(
  agent: Agent,
  task: string
): Promise<{ output: string; tool_uses: number; model_used: string }> {
  const systemPrompt = `${AGENT_PROMPTS[`${agent.name.toLowerCase().replace(/\s+/g, '_')}_autonomous` as keyof typeof AGENT_PROMPTS] || AGENT_PROMPTS.engineer_autonomous}

You are working on: ${task}`;

  const messages: Anthropic.MessageParam[] = [
    {
      role: 'user',
      content: task,
    },
  ];

  let toolUses = 0;
  let continueLoop = true;
  const maxIterations = 20;
  let errorCount = 0;

  // Choose the right model based on agent and task
  const modelChoice = chooseModel(agent.name, task, { previousErrors: errorCount });
  const modelInfo = getModelInfo(modelChoice.tier);
  console.log(`${modelInfo.emoji} ${agent.name} using ${modelInfo.name}: ${modelChoice.reason}`);

  while (continueLoop && toolUses < maxIterations) {
    // Re-evaluate model if we've had errors
    const currentModel = errorCount > 0
      ? chooseModel(agent.name, task, { previousErrors: errorCount }).model
      : modelChoice.model;

    const response = await anthropic.messages.create({
      model: currentModel,
      max_tokens: 4000,
      system: systemPrompt,
      tools: TOOLS,
      messages: messages,
    });

    // Check stop reason
    if (response.stop_reason === 'end_turn') {
      // Agent is done
      const textContent = response.content.find((c) => c.type === 'text');
      return {
        output: textContent && textContent.type === 'text' ? textContent.text : '',
        tool_uses: toolUses,
        model_used: modelChoice.model,
      };
    }

    if (response.stop_reason === 'tool_use') {
      // Execute tools and continue
      const toolResults: Anthropic.MessageParam[] = [];

      for (const content of response.content) {
        if (content.type === 'tool_use') {
          toolUses++;
          console.log(`🔧 ${agent.name} using tool: ${content.name}`);

          const result = await executeTool(content.name, content.input);

          toolResults.push({
            role: 'user',
            content: [
              {
                type: 'tool_result',
                tool_use_id: content.id,
                content: result.result,
              },
            ],
          });
        }
      }

      // Add assistant message and tool results
      messages.push({
        role: 'assistant',
        content: response.content,
      });

      messages.push(...toolResults);
    } else {
      // Unexpected stop reason
      continueLoop = false;
    }
  }

  // Hit iteration limit
  console.warn(`⚠️ ${agent.name} hit iteration limit (${maxIterations} tool uses) without completing`);
  return {
    output: 'Agent hit iteration limit - may not have completed all work',
    tool_uses: toolUses,
    model_used: modelChoice.model,
  };
}

/**
 * Run autonomous mode: agents create actual code and open a PR
 */
export async function runAutonomous(
  projectId: number,
  projectTitle: string,
  projectDescription: string,
  mode: 'manual' | 'autonomous' = 'autonomous',
  selectedAgents?: string[]
): Promise<AutonomousResult> {
  try {
    console.log('🚀 Starting autonomous mode for project', projectId);

    // Get agents
    const agentsResult = await sql`SELECT * FROM agents ORDER BY id`;
    const allAgents = agentsResult.rows as Agent[];

    // Filter to selected agents (default to CEO, Designer, Frontend, Backend)
    const agentNames = selectedAgents || ['CEO', 'Lead Designer', 'Frontend Engineer', 'Backend Engineer'];
    console.log(`🎯 Running ${agentNames.length} agents: ${agentNames.join(', ')}`);

    // Create branch
    const sanitizedTitle = projectTitle
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .substring(0, 30);
    const branchResult = await createBranch(projectId, sanitizedTitle);

    if (!branchResult.success) {
      return {
        success: false,
        error: `Failed to create branch: ${branchResult.error}`,
      };
    }

    const branchName = await getCurrentBranch();
    console.log(`📁 Created branch: ${branchName}`);

    const agentOutputs: { agent: string; summary: string }[] = [];

    // Run each selected agent
    for (const agentName of agentNames) {
      const agent = allAgents.find((a) => a.name === agentName);
      if (!agent) {
        console.warn(`⚠️ Agent not found: ${agentName}`);
        continue;
      }

      // Get agent icon and task description
      const agentInfo = {
        'CEO': { icon: '👔', task: 'Quickly understand what the user wants and plan the work. Don\'t overthink it. Just read what\'s needed and move on.' },
        'Lead Designer': { icon: '🎨', task: 'Make the design changes the user asked for. Read the relevant files, make the changes, write the files back. That\'s it.' },
        'Frontend Engineer': { icon: '💻', task: 'Make the code changes the user asked for. Read the files you need, make the changes, write them back. Don\'t overthink it.' },
        'Backend Engineer': { icon: '⚙️', task: 'Make the backend changes the user asked for. If there are no backend changes needed, just say so and skip it. Otherwise, read files, make changes, write them back.' },
        'Cultural Analyst': { icon: '🌍', task: 'Analyze cultural trends and social movements related to this request. Provide insights.' },
        'Financial Analyst': { icon: '💰', task: 'Analyze business and market implications. Provide financial insights.' },
        'Crypto Analyst': { icon: '₿', task: 'Analyze Web3, crypto, and blockchain aspects. Provide insights.' },
        'Data Analyst': { icon: '📊', task: 'Analyze data and provide quantitative insights.' },
        'Design Researcher': { icon: '🔍', task: 'Research user experience and provide UX insights.' },
        'Presentation Designer': { icon: '📊', task: 'Create or improve presentation materials.' }
      };

      const info = agentInfo[agentName as keyof typeof agentInfo] || { icon: '🤖', task: 'Complete the assigned task.' };

      console.log(`${info.icon} ${agentName} working...`);
      const result = await callAutonomousAgent(
        agent,
        `USER REQUEST: "${projectDescription}"\n\nYour job: ${info.task}`
      );
      agentOutputs.push({
        agent: agentName,
        summary: result.output,
        model: result.model_used,
        tool_uses: result.tool_uses
      });
      console.log(`✅ ${agentName} completed with ${result.tool_uses} tool uses (${result.model_used})`);
    }

    // Get modified files
    const modifiedFiles = await getModifiedFiles();

    if (modifiedFiles.length === 0) {
      return {
        success: false,
        error: 'No files were modified by the agents',
        agent_outputs: agentOutputs,
      };
    }

    console.log(`📝 Modified ${modifiedFiles.length} files`);

    // Stage changes
    await stageFiles(modifiedFiles);

    // Commit
    const commitMessage = `Implement ${projectTitle}

${projectDescription}

Created by: ${agentOutputs.map((a) => a.agent).join(', ')}`;

    const commitResult = await commitChanges(commitMessage);
    if (!commitResult.success) {
      return {
        success: false,
        error: `Failed to commit: ${commitResult.error}`,
        changes: modifiedFiles,
      };
    }

    console.log('✅ Changes committed');

    // Push branch
    if (branchName) {
      const pushResult = await pushBranch(branchName);
      if (!pushResult.success) {
        return {
          success: false,
          error: `Failed to push: ${pushResult.error}`,
          changes: modifiedFiles,
        };
      }
      console.log('✅ Branch pushed');
    }

    // Create PR
    const prDescription = generatePRDescription(
      projectDescription,
      modifiedFiles,
      agentOutputs
    );

    const prResult = await createPullRequest({
      title: `${projectTitle}`,
      body: prDescription,
      head: branchName!,
    });

    if (!prResult.success) {
      return {
        success: false,
        error: `Failed to create PR: ${prResult.error}`,
        changes: modifiedFiles,
      };
    }

    console.log(`✅ PR created: ${prResult.pr_url}`);

    return {
      success: true,
      pr_url: prResult.pr_url,
      pr_number: prResult.pr_number,
      changes: modifiedFiles,
      agent_outputs: agentOutputs,
    };
  } catch (error) {
    console.error('Autonomous mode error:', error);
    return {
      success: false,
      error: String(error),
    };
  }
}
