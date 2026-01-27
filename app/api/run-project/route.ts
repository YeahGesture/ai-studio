import { NextResponse } from 'next/server';
import { getAgents, callAgent, createProject, saveConversation } from '../../../lib/agents/orchestrator';
import { runAutonomous } from '../../../lib/agents/autonomous-orchestrator';

export async function POST(request: Request) {
  try {
    const { projectBrief, projectId: existingProjectId, mode } = await request.json();

    if (!projectBrief) {
      return NextResponse.json({ error: 'Project brief is required' }, { status: 400 });
    }

    // Use existing project or create new one
    const projectId = existingProjectId || await createProject('New Project', projectBrief);

    // If mode is set to 'manual' or 'autonomous', use the autonomous orchestrator
    // This allows the team to actually write code, not just discuss
    if (mode === 'manual' || mode === 'autonomous') {
      console.log(`🚀 Team in ${mode} mode - can write files`);

      const result = await runAutonomous(
        projectId,
        'Team Project',
        projectBrief,
        mode
      );

      if (!result.success) {
        return NextResponse.json({
          success: false,
          error: result.error,
          responses: {
            ceo: result.agent_outputs?.find(a => a.agent === 'CEO')?.summary || '',
            designer: result.agent_outputs?.find(a => a.agent === 'Designer')?.summary || '',
            engineer: result.agent_outputs?.find(a => a.agent === 'Frontend Engineer')?.summary || '',
            backend: result.agent_outputs?.find(a => a.agent === 'Backend Engineer')?.summary || '',
          },
          changes: result.changes,
          needsApproval: result.needsApproval,
          approvalId: result.approvalId,
        });
      }

      return NextResponse.json({
        success: true,
        projectId,
        responses: {
          ceo: result.agent_outputs?.find(a => a.agent === 'CEO')?.summary || 'Planning complete',
          designer: result.agent_outputs?.find(a => a.agent === 'Designer')?.summary || 'Design complete',
          engineer: result.agent_outputs?.find(a => a.agent === 'Frontend Engineer')?.summary || 'Implementation complete',
          backend: result.agent_outputs?.find(a => a.agent === 'Backend Engineer')?.summary || 'Backend complete',
        },
        changes: result.changes,
        pr_url: result.pr_url,
        pr_number: result.pr_number,
        needsApproval: result.needsApproval,
        approvalId: result.approvalId,
      });
    }

    // Otherwise, use regular conversational mode (read-only)
    console.log('💬 Team in chat mode - read-only');

    const agents = await getAgents();
    const ceo = agents.find(a => a.name === 'CEO')!;
    const designer = agents.find(a => a.name === 'Lead Designer')!;
    const engineer = agents.find(a => a.name === 'Frontend Engineer')!;

    // Save user message to conversation history
    await saveConversation(projectId, null as any, null, projectBrief);

    console.log(`\n🧠 Running agents with FULL MEMORY for project ${projectId}...`);

    // CEO responds with FULL memory and conversation history
    console.log('💭 CEO thinking with memory...');
    const ceoResponse = await callAgent(
      ceo,
      projectBrief,
      [], // conversation history loaded from projectId
      true, // useMemory
      projectId // Pass projectId to load conversation history
    );
    await saveConversation(projectId, ceo.id, null, ceoResponse);
    console.log('✓ CEO responded with context');

    // Designer responds with FULL memory and conversation history
    console.log('🎨 Designer thinking with memory...');
    const designerPrompt = `The user just said: "${projectBrief}"\n\nShare your design thoughts and approach. Reference any relevant previous discussions naturally.`;
    const designerResponse = await callAgent(
      designer,
      designerPrompt,
      [],
      true,
      projectId // Designer now has full conversation context including CEO's response
    );
    await saveConversation(projectId, designer.id, null, designerResponse);
    console.log('✓ Designer responded with context');

    // Engineer responds with FULL memory and conversation history
    console.log('💻 Engineer thinking with memory...');
    const engineerPrompt = `The user just said: "${projectBrief}"\n\nShare how you'd approach the technical implementation. Reference any relevant previous discussions naturally.`;
    const engineerResponse = await callAgent(
      engineer,
      engineerPrompt,
      [],
      true,
      projectId // Engineer has full context including CEO and Designer
    );
    await saveConversation(projectId, engineer.id, null, engineerResponse);
    console.log('✓ Engineer responded with context\n');

    return NextResponse.json({
      success: true,
      projectId,
      responses: {
        ceo: ceoResponse,
        designer: designerResponse,
        engineer: engineerResponse,
      }
    });

  } catch (error) {
    console.error('Run project error:', error);
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 });
  }
}