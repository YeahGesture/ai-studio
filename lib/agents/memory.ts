import { sql } from '@vercel/postgres';

interface AgentLearning {
  id: number;
  agent_id: number;
  learning_type: 'preference' | 'pattern' | 'correction' | 'success';
  context: string;
  lesson: string;
  confidence: number;
  created_at: Date;
  last_reinforced: Date;
}

interface Conversation {
  id: number;
  project_id: number;
  from_agent_id: number;
  to_agent_id: number | null;
  message: string;
  created_at: Date;
}

interface Project {
  id: number;
  title: string;
  description: string;
  status: string;
  mode: string;
  created_at: Date;
}

/**
 * Get recent conversations for an agent
 */
export async function getRecentConversations(agentId: number, limit: number = 10): Promise<Conversation[]> {
  const result = await sql`
    SELECT * FROM conversations
    WHERE from_agent_id = ${agentId} OR to_agent_id = ${agentId}
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
  return result.rows as Conversation[];
}

/**
 * Get all learnings for an agent
 */
export async function getAgentLearnings(agentId: number): Promise<AgentLearning[]> {
  const result = await sql`
    SELECT * FROM agent_learnings
    WHERE agent_id = ${agentId}
    ORDER BY confidence DESC, last_reinforced DESC
    LIMIT 20
  `;
  return result.rows as AgentLearning[];
}

/**
 * Get all materials for an agent (documents, references, knowledge base)
 */
export async function getAgentMaterials(agentId: number): Promise<any[]> {
  const result = await sql`
    SELECT * FROM agent_materials
    WHERE agent_id = ${agentId}
    ORDER BY uploaded_at DESC
    LIMIT 10
  `;
  return result.rows;
}

/**
 * Get project context (recent projects)
 */
export async function getRecentProjects(limit: number = 5): Promise<Project[]> {
  const result = await sql`
    SELECT * FROM projects
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
  return result.rows as Project[];
}

/**
 * Save a new learning for an agent
 */
export async function saveAgentLearning(
  agentId: number,
  learningType: 'preference' | 'pattern' | 'correction' | 'success',
  context: string,
  lesson: string,
  confidence: number = 1.0
): Promise<void> {
  // Check if similar learning already exists
  const existing = await sql`
    SELECT id, confidence FROM agent_learnings
    WHERE agent_id = ${agentId}
    AND lesson ILIKE ${`%${lesson.substring(0, 50)}%`}
    LIMIT 1
  `;

  if (existing.rows.length > 0) {
    // Reinforce existing learning
    const newConfidence = Math.min(existing.rows[0].confidence + 0.1, 2.0);
    await sql`
      UPDATE agent_learnings
      SET confidence = ${newConfidence},
          last_reinforced = NOW()
      WHERE id = ${existing.rows[0].id}
    `;
  } else {
    // Create new learning
    await sql`
      INSERT INTO agent_learnings (agent_id, learning_type, context, lesson, confidence)
      VALUES (${agentId}, ${learningType}, ${context}, ${lesson}, ${confidence})
    `;
  }
}

/**
 * Build memory context string for agent prompt
 * This gives the agent their "brain" - all their accumulated knowledge, experiences, and materials
 */
export async function buildMemoryContext(agentId: number, agentName: string): Promise<string> {
  const learnings = await getAgentLearnings(agentId);
  const materials = await getAgentMaterials(agentId);
  const recentConversations = await getRecentConversations(agentId, 5);
  const recentProjects = await getRecentProjects(3);

  let memoryContext = '\n\n═══════════════════════════════════════\n';
  memoryContext += '🧠 YOUR MEMORY & KNOWLEDGE BASE\n';
  memoryContext += '═══════════════════════════════════════\n';

  // Add materials (knowledge base, documents, references)
  if (materials.length > 0) {
    memoryContext += '\n## 📚 Your Knowledge Library\n\n';
    memoryContext += 'You have access to these materials and documents:\n\n';

    materials.forEach((material, idx) => {
      memoryContext += `${idx + 1}. **${material.title}** (${material.material_type || 'reference'})\n`;
      memoryContext += `   ${material.content.substring(0, 200)}${material.content.length > 200 ? '...' : ''}\n\n`;
    });
  }

  // Add learnings
  if (learnings.length > 0) {
    memoryContext += '\n## 💡 Your Learnings & Experience\n\n';
    memoryContext += 'Based on your past experiences, you have learned:\n\n';

    learnings.forEach((learning, idx) => {
      const confidenceLabel = learning.confidence > 1.5 ? '✓✓ Strongly learned' :
                              learning.confidence > 1.0 ? '✓ Learned' :
                              '• New insight';
      memoryContext += `${idx + 1}. ${confidenceLabel}: **${learning.learning_type.toUpperCase()}**\n`;
      memoryContext += `   "${learning.lesson}"\n`;
      memoryContext += `   Context: ${learning.context}\n\n`;
    });
  }

  // Add conversation history across projects
  if (recentConversations.length > 0) {
    memoryContext += '\n## 💬 Recent Conversations (Across All Projects)\n\n';
    memoryContext += 'Your recent interactions:\n\n';

    recentConversations.forEach((conv, idx) => {
      const preview = conv.message.substring(0, 200);
      memoryContext += `${idx + 1}. ${preview}${conv.message.length > 200 ? '...' : ''}\n\n`;
    });
  }

  // Add project context
  if (recentProjects.length > 0) {
    memoryContext += '\n## 📁 Recent Projects You\'ve Worked On\n\n';

    recentProjects.forEach((project, idx) => {
      memoryContext += `${idx + 1}. **${project.title}**\n`;
      memoryContext += `   ${project.description}\n`;
      memoryContext += `   Status: ${project.status} | Mode: ${project.mode}\n\n`;
    });
  }

  if (learnings.length === 0 && materials.length === 0 && recentConversations.length === 0) {
    memoryContext += '\nYou\'re starting fresh with no prior memories. Every conversation will help you learn and grow.\n';
  }

  memoryContext += '\n═══════════════════════════════════════\n\n';
  memoryContext += '💭 Remember: Use this memory naturally in conversation. Reference past learnings, build on previous discussions, and show growth in your thinking.\n\n';

  return memoryContext;
}

/**
 * Extract learnings from a conversation using AI
 */
export async function extractLearningsFromConversation(
  agentId: number,
  agentName: string,
  userMessage: string,
  agentResponse: string
): Promise<void> {
  // Simple pattern-based learning extraction
  // In a production system, you'd use AI to analyze the conversation

  // Check for user preferences
  const preferenceIndicators = ['i prefer', 'i like', 'i want', 'i need', 'always', 'never'];
  const hasPreference = preferenceIndicators.some(indicator =>
    userMessage.toLowerCase().includes(indicator)
  );

  if (hasPreference) {
    await saveAgentLearning(
      agentId,
      'preference',
      `User said: "${userMessage.substring(0, 100)}"`,
      `User expressed a preference in this conversation`,
      0.8
    );
  }

  // Check for successful patterns
  const successIndicators = ['great', 'perfect', 'exactly', 'yes', 'correct', 'love it', 'awesome'];
  const hasSuccess = successIndicators.some(indicator =>
    userMessage.toLowerCase().includes(indicator)
  );

  if (hasSuccess) {
    await saveAgentLearning(
      agentId,
      'success',
      `Previous response worked well`,
      `This type of response was well-received`,
      1.2
    );
  }

  // Check for corrections
  const correctionIndicators = ['no', 'wrong', 'incorrect', 'actually', 'instead', 'not quite'];
  const hasCorrection = correctionIndicators.some(indicator =>
    userMessage.toLowerCase().includes(indicator)
  );

  if (hasCorrection) {
    await saveAgentLearning(
      agentId,
      'correction',
      `User corrected previous understanding`,
      `Need to adjust approach based on user feedback`,
      1.5
    );
  }
}
