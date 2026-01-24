import { NextResponse } from 'next/server';
import { getAgents, callAgent, createProject, saveConversation } from '../../../lib/agents/orchestrator';

export async function POST(request: Request) {
  try {
    const { projectBrief } = await request.json();

    if (!projectBrief) {
      return NextResponse.json({ error: 'Project brief is required' }, { status: 400 });
    }

    const agents = await getAgents();
    const ceo = agents.find(a => a.name === 'CEO')!;
    const designer = agents.find(a => a.name === 'Lead Designer')!;
    const engineer = agents.find(a => a.name === 'Frontend Engineer')!;

    const projectId = await createProject('New Project', projectBrief);

    // CEO responds to the message
    const ceoResponse = await callAgent(
      ceo,
      projectBrief
    );
    await saveConversation(projectId, ceo.id, null, ceoResponse);

    // Designer responds with context from CEO
    const designerPrompt = `The user said: "${projectBrief}"\n\nOur CEO's perspective: ${ceoResponse}\n\nShare your design thoughts and approach.`;
    const designerResponse = await callAgent(designer, designerPrompt);
    await saveConversation(projectId, designer.id, null, designerResponse);

    // Engineer responds with context from CEO and Designer
    const engineerPrompt = `The user said: "${projectBrief}"\n\nCEO's take: ${ceoResponse}\n\nDesigner's vision: ${designerResponse}\n\nShare how you'd approach the technical implementation.`;
    const engineerResponse = await callAgent(engineer, engineerPrompt);
    await saveConversation(projectId, engineer.id, null, engineerResponse);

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