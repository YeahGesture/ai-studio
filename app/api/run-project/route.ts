import { NextResponse } from 'next/server';
import { getAgents, callAgent, createProject, saveConversation } from '../../../lib/agents/orchestrator';

export async function POST(request: Request) {
  try {
    const { projectBrief } = await request.json();

    if (!projectBrief) {
      return NextResponse.json({ error: 'Project brief is required' }, { status: 400 });
    }

    // Get all agents
    const agents = await getAgents();
    const ceo = agents.find(a => a.name === 'CEO')!;
    const designer = agents.find(a => a.name === 'Lead Designer')!;
    const engineer = agents.find(a => a.name === 'Frontend Engineer')!;

    // Create project
    const projectId = await createProject('New Project', projectBrief);

    // CEO receives the brief and analyzes it
    const ceoResponse = await callAgent(
      ceo,
      `I need your help with this project:\n\n${projectBrief}\n\nPlease analyze this brief and provide:\n1. Your understanding of the goal\n2. Key requirements\n3. What you'll delegate to the Designer and Engineer`
    );

    await saveConversation(projectId, ceo.id, null, ceoResponse);

    // CEO delegates to Designer
    const designerPrompt = `The CEO has assigned us this project:\n\n${projectBrief}\n\nCEO's analysis:\n${ceoResponse}\n\nAs Lead Designer, what's your approach? What will you create?`;
    
    const designerResponse = await callAgent(designer, designerPrompt);
    await saveConversation(projectId, designer.id, null, designerResponse);

    // CEO delegates to Engineer
    const engineerPrompt = `The CEO has assigned us this project:\n\n${projectBrief}\n\nCEO's analysis:\n${ceoResponse}\n\nDesigner's approach:\n${designerResponse}\n\nAs Frontend Engineer, how will you implement this?`;
    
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