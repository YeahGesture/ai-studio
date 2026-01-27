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
import { createDeployment } from '../tools/vercel-operations';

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
  approvalType?: string;
  approvalId?: number;
  pendingChanges?: any[];
}

/**
 * Log agent activity to database
 */
async function logActivity(params: {
  project_id: number;
  agent_id: number;
  activity_type: string;
  status: string;
  file_path?: string;
  details?: string;
  metadata?: any;
}) {
  try {
    await sql`
      INSERT INTO agent_activities
      (project_id, agent_id, activity_type, details, file_path, status, metadata)
      VALUES (
        ${params.project_id},
        ${params.agent_id},
        ${params.activity_type},
        ${params.details || null},
        ${params.file_path || null},
        ${params.status},
        ${params.metadata ? JSON.stringify(params.metadata) : null}
      )
    `;
  } catch (error) {
    console.error('Error logging activity:', error);
  }
}

/**
 * Create a pending approval
 */
async function createApproval(params: {
  project_id: number;
  agent_id: number;
  approval_type: string;
  file_changes?: any[];
  git_branch?: string;
  commit_message?: string;
}): Promise<number | null> {
  try {
    const result = await sql`
      INSERT INTO pending_approvals
      (project_id, agent_id, approval_type, file_changes, git_branch, commit_message, status)
      VALUES (
        ${params.project_id},
        ${params.agent_id},
        ${params.approval_type},
        ${params.file_changes ? JSON.stringify(params.file_changes) : null},
        ${params.git_branch || null},
        ${params.commit_message || null},
        'pending'
      )
      RETURNING id
    `;
    return result.rows[0]?.id || null;
  } catch (error) {
    console.error('Error creating approval:', error);
    return null;
  }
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
    name: 'deploy_to_vercel',
    description:
      'Deploy the current branch to Vercel. Use this after pushing code to GitHub. Only available in autonomous mode or when user approves in manual mode.',
    input_schema: {
      type: 'object',
      properties: {
        branch_name: {
          type: 'string',
          description: 'Git branch to deploy',
        },
        environment: {
          type: 'string',
          enum: ['preview', 'production'],
          description: 'Deployment target (default: preview)',
        },
      },
      required: ['branch_name'],
    },
  },
];

/**
 * Execute a tool call from Claude
 */
async function executeTool(
  toolName: string,
  toolInput: any,
  context: {
    mode: 'manual' | 'autonomous';
    projectId: number;
    agentId: number;
    hasCheckedCode: boolean;
  }
): Promise<{ result: string; success: boolean; needsApproval?: boolean }> {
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
        // Pre-code validation: ensure agent has checked code first
        if (!context.hasCheckedCode) {
          return {
            success: false,
            result: 'ERROR: You must use read_file or list_files to check existing code before writing files. This ensures you understand the codebase structure and avoid duplicating or breaking existing functionality.',
          };
        }

        if (context.mode === 'manual') {
          // Manual mode: log activity as awaiting approval, don't write file yet
          await logActivity({
            project_id: context.projectId,
            agent_id: context.agentId,
            activity_type: 'file_write',
            status: 'awaiting_approval',
            file_path: toolInput.path,
            details: 'File write awaiting approval',
            metadata: { content_preview: toolInput.content.substring(0, 200) },
          });

          return {
            success: true,
            needsApproval: true,
            result: `File write queued for approval: ${toolInput.path}. Waiting for user approval before writing.`,
          };
        } else {
          // Autonomous mode: write file immediately
          const result = await writeFile(toolInput.path, toolInput.content);
          if (result.success) {
            await logActivity({
              project_id: context.projectId,
              agent_id: context.agentId,
              activity_type: 'file_write',
              status: 'completed',
              file_path: toolInput.path,
              details: 'File written successfully',
            });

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

      case 'deploy_to_vercel': {
        const environment = toolInput.environment || 'preview';

        if (context.mode === 'manual') {
          // Manual mode: log activity as awaiting approval
          await logActivity({
            project_id: context.projectId,
            agent_id: context.agentId,
            activity_type: 'deploy_start',
            status: 'awaiting_approval',
            details: `Deployment to ${environment} awaiting approval`,
            metadata: { branch: toolInput.branch_name, environment },
          });

          return {
            success: true,
            needsApproval: true,
            result: `Deployment to ${environment} queued for approval. Branch: ${toolInput.branch_name}`,
          };
        } else {
          // Autonomous mode: deploy immediately
          await logActivity({
            project_id: context.projectId,
            agent_id: context.agentId,
            activity_type: 'deploy_start',
            status: 'in_progress',
            details: `Starting deployment to ${environment}`,
            metadata: { branch: toolInput.branch_name, environment },
          });

          const deployResult = await createDeployment(
            toolInput.branch_name,
            environment
          );

          if (deployResult.success) {
            // Save to deployments table
            try {
              await sql`
                INSERT INTO deployments
                (project_id, agent_id, vercel_deployment_id, deployment_url, git_branch, status)
                VALUES (
                  ${context.projectId},
                  ${context.agentId},
                  ${deployResult.deployment_id},
                  ${deployResult.url},
                  ${toolInput.branch_name},
                  ${deployResult.status}
                )
              `;
            } catch (error) {
              console.error('Error saving deployment:', error);
            }

            await logActivity({
              project_id: context.projectId,
              agent_id: context.agentId,
              activity_type: 'deploy_complete',
              status: 'completed',
              details: `Deployment started successfully`,
              metadata: {
                deployment_id: deployResult.deployment_id,
                url: deployResult.url,
              },
            });

            return {
              success: true,
              result: `Deployment started successfully! URL: ${deployResult.url}\nDeployment ID: ${deployResult.deployment_id}\nStatus: ${deployResult.status}`,
            };
          } else {
            await logActivity({
              project_id: context.projectId,
              agent_id: context.agentId,
              activity_type: 'deploy_complete',
              status: 'failed',
              details: `Deployment failed: ${deployResult.error}`,
            });

            return {
              success: false,
              result: `Deployment failed: ${deployResult.error}`,
            };
          }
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
  task: string,
  context: {
    mode: 'manual' | 'autonomous';
    projectId: number;
  }
): Promise<{ output: string; tool_uses: number; needsApproval: boolean }> {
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
  let hasCheckedCode = false;
  let needsApproval = false;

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
        needsApproval,
      };
    }

    if (response.stop_reason === 'tool_use') {
      // Execute tools and continue
      const toolResults: Anthropic.MessageParam[] = [];

      for (const content of response.content) {
        if (content.type === 'tool_use') {
          toolUses++;
          console.log(`🔧 ${agent.name} using tool: ${content.name}`);

          // Track if agent has checked code
          if (content.name === 'read_file' || content.name === 'list_files') {
            hasCheckedCode = true;
          }

          const result = await executeTool(content.name, content.input, {
            mode: context.mode,
            projectId: context.projectId,
            agentId: agent.id,
            hasCheckedCode,
          });

          if (result.needsApproval) {
            needsApproval = true;
          }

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
    needsApproval,
  };
}

/**
 * Run autonomous mode: agents create actual code and open a PR
 */
export async function runAutonomous(
  projectId: number,
  projectTitle: string,
  projectDescription: string,
  mode: 'manual' | 'autonomous' = 'manual' // Default to manual (safer)
): Promise<AutonomousResult> {
  try {
    console.log(`🚀 Starting ${mode} mode for project`, projectId);

    // Get agents
    const agentsResult = await sql`SELECT * FROM agents ORDER BY id`;
    const agents = agentsResult.rows as Agent[];

    const context = { mode, projectId };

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
        `Plan this project: ${projectDescription}\n\nBreak it down into clear tasks for the Designer, Frontend Engineer, and Backend Engineer.`,
        context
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
        `Design and implement the UI for: ${projectDescription}\n\nCreate the necessary component files with styling.`,
        context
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
        `Implement the frontend for: ${projectDescription}\n\nWrite the React components, client-side logic, and interactions.`,
        context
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
        `Implement the backend for: ${projectDescription}\n\nWrite the API routes, database queries, and server-side logic.`,
        context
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

    // In manual mode, create approval and stop here
    if (mode === 'manual') {
      console.log('⏸️  Manual mode: Creating approval for file changes and git operations');

      // Read file contents for approval
      const fileChanges = await Promise.all(
        modifiedFiles.map(async (filePath) => {
          const fileResult = await readFile(filePath);
          return {
            path: filePath,
            content: fileResult.success ? fileResult.content : '',
            action: 'modified',
          };
        })
      );

      const commitMessage = `Implement ${projectTitle}

${projectDescription}

Created by: ${agentOutputs.map((a) => a.agent).join(', ')}`;

      // Create approval
      const approvalId = await createApproval({
        project_id: projectId,
        agent_id: ceo?.id || agents[0].id,
        approval_type: 'file_changes_and_git',
        file_changes: fileChanges,
        git_branch: branchName!,
        commit_message: commitMessage,
      });

      return {
        success: true,
        needsApproval: true,
        approvalType: 'file_changes_and_git',
        approvalId: approvalId || undefined,
        changes: modifiedFiles,
        agent_outputs: agentOutputs,
        pendingChanges: fileChanges,
      };
    }

    // Autonomous mode: continue with git operations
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
