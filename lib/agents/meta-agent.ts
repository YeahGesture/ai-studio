import Anthropic from '@anthropic-ai/sdk';
import { sql } from '@vercel/postgres';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

interface PRFeedback {
  id: number;
  project_id: number;
  pr_url: string;
  status: string;
  feedback_summary: string;
  detailed_feedback: string;
  created_at: string;
}

export async function analyzeRecentFeedback() {
  console.log('🧠 Meta-agent analyzing recent PR feedback...');

  // Get unanalyzed feedback from last 7 days
  const result = await sql`
    SELECT * FROM pr_feedback
    WHERE created_at > NOW() - INTERVAL '7 days'
    ORDER BY created_at DESC
    LIMIT 20
  `;

  const feedbacks = result.rows as PRFeedback[];

  if (feedbacks.length === 0) {
    console.log('No recent feedback to analyze');
    return;
  }

  // Ask Claude to extract learnings
  const prompt = `You are a Learning Agent analyzing PR review feedback to help other AI agents improve.

Here are recent PR reviews:

${feedbacks.map(f => `
PR #${f.id} - Status: ${f.status}
Feedback: ${f.feedback_summary}
Details: ${f.detailed_feedback}
`).join('\n---\n')}

Extract key learnings for each agent type (CEO, Designer, Engineer). Return JSON:

{
  "learnings": [
    {
      "agent": "Engineer",
      "learning_type": "preference|pattern|correction|success",
      "context": "Brief context of what happened",
      "lesson": "What should be remembered",
      "confidence": 0.8
    }
  ]
}

Focus on:
- Repeated patterns (high confidence)
- User preferences
- Common mistakes to avoid
- Successful approaches to replicate`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }]
  });

  const content = response.content[0];
  if (content.type !== 'text') return;

  // Parse learnings
  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.log('Could not parse learnings');
    return;
  }

  const parsed = JSON.parse(jsonMatch[0]);

  // Save learnings to database
  for (const learning of parsed.learnings) {
    // Get agent ID
    const agentResult = await sql`
      SELECT id FROM agents WHERE name = ${learning.agent} OR role LIKE ${`%${learning.agent}%`}
    `;

    if (agentResult.rows.length === 0) continue;

    const agentId = agentResult.rows[0].id;

    // Check if similar learning exists
    const existing = await sql`
      SELECT id, confidence FROM agent_learnings
      WHERE agent_id = ${agentId}
      AND lesson ILIKE ${`%${learning.lesson.substring(0, 50)}%`}
    `;

    if (existing.rows.length > 0) {
      // Reinforce existing learning
      await sql`
        UPDATE agent_learnings
        SET confidence = LEAST(confidence + 0.1, 1.0),
            last_reinforced = NOW()
        WHERE id = ${existing.rows[0].id}
      `;
      console.log('📈 Reinforced learning:', learning.lesson.substring(0, 50));
    } else {
      // Create new learning
      await sql`
        INSERT INTO agent_learnings (agent_id, learning_type, context, lesson, confidence)
        VALUES (${agentId}, ${learning.learning_type}, ${learning.context}, ${learning.lesson}, ${learning.confidence})
      `;
      console.log('✨ New learning:', learning.lesson.substring(0, 50));
    }
  }

  console.log(`✅ Processed ${parsed.learnings.length} learnings`);
}
