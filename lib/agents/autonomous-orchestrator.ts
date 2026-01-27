import Anthropic from '@anthropic-ai/sdk';
import { sql } from '@vercel/postgres';
import { AGENT_PROMPTS } from './prompts';
import { readFile, writeFile, listFiles } from '../tools/file-operations';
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
  agent_outputs?: { agent: string; summary: string }[];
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
): Promise<{ output: string; tool_uses: number }> {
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

  while (continueLoop && toolUses < 20) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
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

  return {
    output: 'Agent completed work',
    tool_uses: toolUses,
  };
}

/**
 * Run autonomous mode: agents create actual code and open a PR
 */
export async function runAutonomous(
  projectId: number,
  projectTitle: string,
  projectDescription: string,
  mode: 'manual' | 'autonomous' = 'autonomous'
): Promise<AutonomousResult> {
  try {
    console.log('🚀 Starting autonomous mode for project', projectId);

    // Get agents
    const agentsResult = await sql`SELECT * FROM agents ORDER BY id`;
    const agents = agentsResult.rows as Agent[];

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

    // CEO plans the work
    const ceo = agents.find((a) => a.name === 'CEO');
    if (ceo) {
      console.log('👔 CEO planning...');
      const ceoResult = await callAutonomousAgent(
        ceo,
        `Plan this project: ${projectDescription}\n\nBreak it down into clear tasks for the Designer, Frontend Engineer, and Backend Engineer.`
      );
      agentOutputs.push({ agent: 'CEO', summary: ceoResult.output });
      console.log(`✅ CEO completed with ${ceoResult.tool_uses} tool uses`);
    }

    // Designer creates UI
    const designer = agents.find((a) => a.name.includes('Designer'));
    if (designer) {
      console.log('🎨 Designer working...');
      const designerResult = await callAutonomousAgent(
        designer,
        `Design and implement the UI for: ${projectDescription}\n\nCreate the necessary component files with styling.`
      );
      agentOutputs.push({ agent: 'Designer', summary: designerResult.output });
      console.log(
        `✅ Designer completed with ${designerResult.tool_uses} tool uses`
      );
    }

    // Frontend Engineer implements UI logic
    const frontendEngineer = agents.find((a) => a.name === 'Frontend Engineer');
    if (frontendEngineer) {
      console.log('💻 Frontend Engineer coding...');
      const frontendResult = await callAutonomousAgent(
        frontendEngineer,
        `Implement the frontend for: ${projectDescription}\n\nWrite the React components, client-side logic, and interactions.`
      );
      agentOutputs.push({ agent: 'Frontend Engineer', summary: frontendResult.output });
      console.log(
        `✅ Frontend Engineer completed with ${frontendResult.tool_uses} tool uses`
      );
    }

    // Backend Engineer implements server logic
    const backendEngineer = agents.find((a) => a.name === 'Backend Engineer');
    if (backendEngineer) {
      console.log('⚙️ Backend Engineer coding...');
      const backendResult = await callAutonomousAgent(
        backendEngineer,
        `Implement the backend for: ${projectDescription}\n\nWrite the API routes, database queries, and server-side logic.`
      );
      agentOutputs.push({ agent: 'Backend Engineer', summary: backendResult.output });
      console.log(
        `✅ Backend Engineer completed with ${backendResult.tool_uses} tool uses`
      );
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
