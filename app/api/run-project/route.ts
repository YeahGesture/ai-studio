import { NextResponse } from 'next/server';
import { getAgents, callAgent, callAgentWithTools, createProject, saveConversation } from '../../../lib/agents/orchestrator';

export async function POST(request: Request) {
  try {
    const { projectBrief, projectId: existingProjectId } = await request.json();

    if (!projectBrief) {
      return NextResponse.json({ error: 'Project brief is required' }, { status: 400 });
    }

    const agents = await getAgents();
    const ceo = agents.find(a => a.name === 'CEO')!;
    const designer = agents.find(a => a.name === 'Lead Designer')!;
    const engineer = agents.find(a => a.name === 'Frontend Engineer')!;

    // Use existing project or create new one
    const projectId = existingProjectId || await createProject('New Project', projectBrief);

    // Save user message to conversation history
    await saveConversation(projectId, null as any, null, projectBrief);

    console.log(`\n🧠 Running COLLABORATIVE agents for project ${projectId}...`);

    // CEO responds first - sets direction
    console.log('💭 CEO thinking...');
    const ceoResponse = await callAgent(
      ceo,
      projectBrief,
      [],
      true,
      projectId
    );
    await saveConversation(projectId, ceo.id, null, ceoResponse);
    console.log('✓ CEO responded');

    // Designer responds - SEES CEO's response
    console.log('🎨 Designer thinking (sees CEO response)...');
    const designerPrompt = `User request: "${projectBrief}"

**CEO just said:**
${ceoResponse}

---

Now respond as the Lead Designer. Build on the CEO's direction. Be specific about UI/UX decisions. If you disagree with something, say so.`;

    const designerResponse = await callAgent(
      designer,
      designerPrompt,
      [],
      true,
      projectId
    );
    await saveConversation(projectId, designer.id, null, designerResponse);
    console.log('✓ Designer responded');

    // Engineer responds WITH TOOLS - can actually write code
    console.log('💻 Engineer coding (has file access)...');
    const engineerPrompt = `User request: "${projectBrief}"

**CEO said:**
${ceoResponse}

**Lead Designer said:**
${designerResponse}

---

You are the Frontend Engineer. You have access to tools to READ and WRITE files.

If the user is asking for a feature or fix:
1. Use list_files to explore the codebase structure
2. Use read_file to understand existing code
3. Use write_file to implement the changes

Don't just talk about what you would do - actually do it. Create or modify the files needed.

After making changes, summarize what you did.`;

    const engineerResult = await callAgentWithTools(
      engineer,
      engineerPrompt,
      projectId
    );
    await saveConversation(projectId, engineer.id, null, engineerResult.response);

    // Log files modified
    if (engineerResult.filesModified.length > 0) {
      console.log(`✓ Engineer modified ${engineerResult.filesModified.length} files: ${engineerResult.filesModified.join(', ')}`);
    } else {
      console.log('✓ Engineer responded (no files modified)');
    }

    return NextResponse.json({
      success: true,
      projectId,
      filesModified: engineerResult.filesModified,
      responses: {
        ceo: ceoResponse,
        designer: designerResponse,
        engineer: engineerResult.response,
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
