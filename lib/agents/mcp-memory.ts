import { sql } from '@vercel/postgres';
import { getAgentLearnings, getAgentMaterials, saveAgentLearning } from './memory';

/**
 * MCP Memory Integration
 * Enhances the existing database memory with MCP-style operations
 */

interface MemoryEntry {
  id: string;
  content: string;
  type: 'fact' | 'preference' | 'pattern' | 'context';
  timestamp: Date;
  relevance: number;
  metadata?: Record<string, any>;
}

/**
 * Store a memory entry with semantic context
 */
export async function storeMemory(
  agentId: number,
  content: string,
  type: 'fact' | 'preference' | 'pattern' | 'context',
  metadata?: Record<string, any>
): Promise<void> {
  // Map MCP memory types to our learning types
  const learningTypeMap = {
    fact: 'pattern' as const,
    preference: 'preference' as const,
    pattern: 'pattern' as const,
    context: 'success' as const,
  };

  await saveAgentLearning(
    agentId,
    learningTypeMap[type],
    metadata?.context || 'Memory stored via MCP',
    content,
    1.0
  );
}

/**
 * Retrieve memories based on semantic similarity
 * In production, this would use embeddings for semantic search
 */
export async function retrieveMemories(
  agentId: number,
  query: string,
  limit: number = 10
): Promise<MemoryEntry[]> {
  // For now, use keyword-based search
  // In production, use vector embeddings and cosine similarity
  const learnings = await getAgentLearnings(agentId);

  const keywords = query.toLowerCase().split(' ').filter(w => w.length > 3);

  const scoredMemories = learnings.map(learning => {
    const content = `${learning.lesson} ${learning.context}`.toLowerCase();
    const score = keywords.reduce((acc, keyword) => {
      return acc + (content.includes(keyword) ? 1 : 0);
    }, 0);

    return {
      id: learning.id.toString(),
      content: learning.lesson,
      type: learning.learning_type === 'preference' ? 'preference' as const : 'pattern' as const,
      timestamp: learning.created_at,
      relevance: score * learning.confidence,
      metadata: {
        context: learning.context,
        confidence: learning.confidence,
      },
    };
  });

  // Sort by relevance and return top results
  return scoredMemories
    .filter(m => m.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, limit);
}

/**
 * Update memory relevance based on usage
 */
export async function reinforceMemory(
  agentId: number,
  memoryId: string
): Promise<void> {
  const id = parseInt(memoryId);

  await sql`
    UPDATE agent_learnings
    SET confidence = LEAST(confidence + 0.1, 2.0),
        last_reinforced = NOW()
    WHERE id = ${id} AND agent_id = ${agentId}
  `;
}

/**
 * Delete or deprecate old memories
 */
export async function forgetMemory(
  agentId: number,
  memoryId: string
): Promise<void> {
  const id = parseInt(memoryId);

  await sql`
    UPDATE agent_learnings
    SET confidence = GREATEST(confidence - 0.5, 0.1)
    WHERE id = ${id} AND agent_id = ${agentId}
  `;
}

/**
 * Get memory statistics for an agent
 */
export async function getMemoryStats(agentId: number): Promise<{
  total_memories: number;
  by_type: Record<string, number>;
  avg_confidence: number;
}> {
  const stats = await sql`
    SELECT
      COUNT(*) as total,
      learning_type,
      AVG(confidence) as avg_conf
    FROM agent_learnings
    WHERE agent_id = ${agentId}
    GROUP BY learning_type
  `;

  const total = stats.rows.reduce((sum, row) => sum + parseInt(row.total), 0);
  const byType = stats.rows.reduce((acc, row) => {
    acc[row.learning_type] = parseInt(row.total);
    return acc;
  }, {} as Record<string, number>);
  const avgConfidence = stats.rows.reduce((sum, row) => sum + parseFloat(row.avg_conf), 0) / (stats.rows.length || 1);

  return {
    total_memories: total,
    by_type: byType,
    avg_confidence: avgConfidence,
  };
}

/**
 * Consolidate similar memories to prevent redundancy
 */
export async function consolidateMemories(agentId: number): Promise<void> {
  // Find similar memories (same learning_type, similar lesson)
  const learnings = await getAgentLearnings(agentId);

  const groups: Record<string, typeof learnings> = {};

  learnings.forEach(learning => {
    const key = `${learning.learning_type}_${learning.lesson.substring(0, 30)}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(learning);
  });

  // Merge duplicates
  for (const group of Object.values(groups)) {
    if (group.length > 1) {
      // Keep the one with highest confidence, boost it
      const strongest = group.reduce((max, curr) =>
        curr.confidence > max.confidence ? curr : max
      );

      await sql`
        UPDATE agent_learnings
        SET confidence = LEAST(confidence + ${group.length * 0.1}, 2.0)
        WHERE id = ${strongest.id}
      `;

      // Delete the others
      const idsToDelete = group.filter(l => l.id !== strongest.id).map(l => l.id);
      if (idsToDelete.length > 0) {
        for (const id of idsToDelete) {
          await sql`
            DELETE FROM agent_learnings
            WHERE id = ${id}
          `;
        }
      }
    }
  }
}

/**
 * Export memories for backup or transfer
 */
export async function exportMemories(agentId: number): Promise<string> {
  const learnings = await getAgentLearnings(agentId);
  const materials = await getAgentMaterials(agentId);

  return JSON.stringify({
    agent_id: agentId,
    exported_at: new Date().toISOString(),
    learnings,
    materials,
  }, null, 2);
}

/**
 * Import memories from backup
 */
export async function importMemories(
  agentId: number,
  data: string
): Promise<void> {
  const parsed = JSON.parse(data);

  for (const learning of parsed.learnings || []) {
    await saveAgentLearning(
      agentId,
      learning.learning_type,
      learning.context,
      learning.lesson,
      learning.confidence
    );
  }
}
