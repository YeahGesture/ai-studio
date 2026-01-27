import { NextResponse } from 'next/server';
import { runAutonomous } from '../../../lib/agents/autonomous-orchestrator';
import { createProject } from '../../../lib/agents/orchestrator';

// Smart agent selection based on task keywords
function selectAgentsForTask(task: string, requestedAgents?: string[]): string[] {
  // If specific agents requested, use those
  if (requestedAgents && requestedAgents.length > 0) {
    return requestedAgents;
  }

  const taskLower = task.toLowerCase();
  const selectedAgents: string[] = [];

  // Always include CEO for coordination (unless it's clearly a single-agent task)
  const isSingleAgentTask =
    taskLower.includes('frontend only') ||
    taskLower.includes('backend only') ||
    taskLower.includes('design only') ||
    taskLower.includes('just the');

  if (!isSingleAgentTask) {
    selectedAgents.push('CEO');
  }

  // Frontend work
  if (
    taskLower.includes('ui') ||
    taskLower.includes('component') ||
    taskLower.includes('page') ||
    taskLower.includes('frontend') ||
    taskLower.includes('react') ||
    taskLower.includes('interface') ||
    taskLower.includes('button') ||
    taskLower.includes('form') ||
    taskLower.includes('display')
  ) {
    selectedAgents.push('Frontend Engineer');
  }

  // Backend work
  if (
    taskLower.includes('api') ||
    taskLower.includes('backend') ||
    taskLower.includes('database') ||
    taskLower.includes('server') ||
    taskLower.includes('endpoint') ||
    taskLower.includes('query')
  ) {
    selectedAgents.push('Backend Engineer');
  }

  // Design work
  if (
    taskLower.includes('design') ||
    taskLower.includes('color') ||
    taskLower.includes('style') ||
    taskLower.includes('layout') ||
    taskLower.includes('look') ||
    taskLower.includes('visual') ||
    taskLower.includes('theme') ||
    taskLower.includes('prettier') ||
    taskLower.includes('aesthetic')
  ) {
    selectedAgents.push('Lead Designer');
  }

  // Research/Analysis work
  if (
    taskLower.includes('research') ||
    taskLower.includes('analyze') ||
    taskLower.includes('data') ||
    taskLower.includes('trend') ||
    taskLower.includes('market') ||
    taskLower.includes('crypto') ||
    taskLower.includes('web3') ||
    taskLower.includes('financial') ||
    taskLower.includes('cultural')
  ) {
    // Select specific analysts based on keywords
    if (taskLower.includes('crypto') || taskLower.includes('web3') || taskLower.includes('blockchain')) {
      selectedAgents.push('Crypto Analyst');
    }
    if (taskLower.includes('market') || taskLower.includes('business') || taskLower.includes('financial')) {
      selectedAgents.push('Financial Analyst');
    }
    if (taskLower.includes('culture') || taskLower.includes('trend') || taskLower.includes('social')) {
      selectedAgents.push('Cultural Analyst');
    }
    if (taskLower.includes('data') || taskLower.includes('statistics') || taskLower.includes('quantitative')) {
      selectedAgents.push('Data Analyst');
    }
    if (taskLower.includes('user') || taskLower.includes('ux') || taskLower.includes('usability')) {
      selectedAgents.push('Design Researcher');
    }
  }

  // Presentation work
  if (
    taskLower.includes('presentation') ||
    taskLower.includes('slide') ||
    taskLower.includes('pitch deck') ||
    taskLower.includes('present')
  ) {
    selectedAgents.push('Presentation Designer');
  }

  // Default: if no agents selected, use product team (CEO + Designer + Frontend)
  if (selectedAgents.length === 0) {
    return ['CEO', 'Lead Designer', 'Frontend Engineer'];
  }

  // Remove duplicates
  return [...new Set(selectedAgents)];
}

export async function POST(request: Request) {
  try {
    const { projectBrief, projectId: existingProjectId, mode, agents: requestedAgents } = await request.json();

    if (!projectBrief) {
      return NextResponse.json({ error: 'Project brief is required' }, { status: 400 });
    }

    const projectId = existingProjectId || await createProject('New Project', projectBrief);

    // Smart agent selection
    const selectedAgents = selectAgentsForTask(projectBrief, requestedAgents);

    console.log(`\n🎯 Smart routing: Selected ${selectedAgents.length} agents for task`);
    console.log(`📋 Agents: ${selectedAgents.join(', ')}`);

    // Use autonomous orchestrator with selected agents
    if (mode === 'manual' || mode === 'autonomous') {
      console.log(`🚀 Team in ${mode} mode - can write files`);

      const result = await runAutonomous(
        projectId,
        'Team Project',
        projectBrief,
        mode,
        selectedAgents // Pass selected agents
      );

      return NextResponse.json({
        success: result.success,
        projectId,
        error: result.error,
        selectedAgents, // Return which agents were used
        responses: {
          ceo: result.agent_outputs?.find(a => a.agent === 'CEO')?.summary || '',
          designer: result.agent_outputs?.find(a => a.agent === 'Lead Designer')?.summary || '',
          engineer: result.agent_outputs?.find(a => a.agent === 'Frontend Engineer')?.summary || '',
          backend: result.agent_outputs?.find(a => a.agent === 'Backend Engineer')?.summary || '',
          cultural: result.agent_outputs?.find(a => a.agent === 'Cultural Analyst')?.summary || '',
          financial: result.agent_outputs?.find(a => a.agent === 'Financial Analyst')?.summary || '',
          crypto: result.agent_outputs?.find(a => a.agent === 'Crypto Analyst')?.summary || '',
          data: result.agent_outputs?.find(a => a.agent === 'Data Analyst')?.summary || '',
          ux_researcher: result.agent_outputs?.find(a => a.agent === 'Design Researcher')?.summary || '',
          presenter: result.agent_outputs?.find(a => a.agent === 'Presentation Designer')?.summary || '',
        },
        changes: result.changes,
        pr_url: result.pr_url,
        pr_number: result.pr_number,
        needsApproval: result.needsApproval,
        approvalId: result.approvalId,
      });
    }

    // Chat mode (read-only) - not implemented here, use original run-project endpoint
    return NextResponse.json({
      error: 'Chat mode not supported in this endpoint. Use /api/run-project'
    }, { status: 400 });

  } catch (error) {
    console.error('Run team error:', error);
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 });
  }
}
