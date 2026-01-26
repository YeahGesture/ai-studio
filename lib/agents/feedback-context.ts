import { sql } from '@vercel/postgres';

interface PRFeedback {
  id: number;
  project_id: number;
  pr_url: string;
  pr_number: number | null;
  status: string;
  feedback_summary: string | null;
  detailed_feedback: string | null;
  created_at: Date;
  project_description?: string;
}

/**
 * Get relevant PR feedback for context
 */
export async function getRelevantPRFeedback(limit: number = 10): Promise<PRFeedback[]> {
  const result = await sql`
    SELECT pf.*, p.description as project_description
    FROM pr_feedback pf
    LEFT JOIN projects p ON pf.project_id = p.id
    ORDER BY pf.created_at DESC
    LIMIT ${limit}
  `;

  return result.rows as PRFeedback[];
}

/**
 * Build PR feedback context for agent prompts
 */
export async function buildPRFeedbackContext(agentName: string): Promise<string> {
  const recentFeedback = await getRelevantPRFeedback(10);

  if (recentFeedback.length === 0) {
    return '';
  }

  let context = '\n## Learning from Past PR Reviews\n\n';
  context += 'Based on previous code review feedback from the user:\n\n';

  // Categorize feedback
  const approvedPRs = recentFeedback.filter(f => f.status === 'approved' || f.status === 'merged');
  const changesRequested = recentFeedback.filter(f => f.status === 'changes_requested');

  // What worked well (approved PRs)
  if (approvedPRs.length > 0) {
    context += '### ✅ Approaches That Worked Well:\n\n';
    approvedPRs.slice(0, 3).forEach((feedback, idx) => {
      context += `${idx + 1}. **Project:** ${feedback.project_description || 'Unknown'}\n`;
      if (feedback.feedback_summary) {
        context += `   **Feedback:** ${feedback.feedback_summary}\n`;
      }
      context += `   **Status:** ${feedback.status}\n\n`;
    });
  }

  // What needed changes (corrections)
  if (changesRequested.length > 0) {
    context += '### ⚠️ Areas That Needed Improvement:\n\n';
    changesRequested.slice(0, 3).forEach((feedback, idx) => {
      context += `${idx + 1}. **Project:** ${feedback.project_description || 'Unknown'}\n`;
      if (feedback.feedback_summary) {
        context += `   **Feedback:** ${feedback.feedback_summary}\n`;
      }
      if (feedback.detailed_feedback) {
        const preview = feedback.detailed_feedback.substring(0, 150);
        context += `   **Details:** ${preview}${feedback.detailed_feedback.length > 150 ? '...' : ''}\n`;
      }
      context += '\n';
    });
  }

  // Agent-specific insights
  context += `### 📋 Key Takeaways for ${agentName}:\n\n`;

  const allFeedbackText = recentFeedback
    .map(f => `${f.feedback_summary || ''} ${f.detailed_feedback || ''}`)
    .join(' ')
    .toLowerCase();

  if (agentName.includes('CEO')) {
    const insights = [];
    if (allFeedbackText.includes('scope')) insights.push('Be clear about project scope and requirements');
    if (allFeedbackText.includes('timeline')) insights.push('Set realistic timelines and expectations');
    if (changesRequested.length > approvedPRs.length) {
      insights.push('Recent work needed revisions - ensure thorough planning upfront');
    }
    insights.forEach(insight => context += `- ${insight}\n`);
  }

  if (agentName.includes('Designer')) {
    const insights = [];
    if (allFeedbackText.includes('color')) insights.push('User has specific color preferences - reference past approved designs');
    if (allFeedbackText.includes('mobile') || allFeedbackText.includes('responsive')) {
      insights.push('Mobile-first design is important to the user');
    }
    if (allFeedbackText.includes('accessibility')) insights.push('Accessibility is a high priority');
    if (allFeedbackText.includes('spacing')) insights.push('Pay careful attention to spacing and layout consistency');
    insights.forEach(insight => context += `- ${insight}\n`);
  }

  if (agentName.includes('Engineer')) {
    const insights = [];
    if (allFeedbackText.includes('comment') || allFeedbackText.includes('documentation')) {
      insights.push('User expects thorough code comments and documentation');
    }
    if (allFeedbackText.includes('test')) insights.push('Include comprehensive tests with all implementations');
    if (allFeedbackText.includes('typescript')) insights.push('Use strong TypeScript typing');
    if (allFeedbackText.includes('performance')) insights.push('Performance optimization is important');
    if (allFeedbackText.includes('reusable')) insights.push('Build reusable, well-structured components');
    insights.forEach(insight => context += `- ${insight}\n`);
  }

  return context;
}

/**
 * Get feedback statistics
 */
export async function getPRFeedbackStats(): Promise<{
  totalPRs: number;
  approvalRate: number;
  recentTrend: string;
}> {
  const result = await sql`
    SELECT
      COUNT(*) as total,
      COUNT(CASE WHEN status IN ('approved', 'merged') THEN 1 END) as approved
    FROM pr_feedback
  `;

  const stats = result.rows[0];
  const total = parseInt(stats.total);
  const approved = parseInt(stats.approved);
  const approvalRate = total > 0 ? (approved / total) * 100 : 0;

  // Get recent trend (last 5 PRs)
  const recentResult = await sql`
    SELECT status FROM pr_feedback
    ORDER BY created_at DESC
    LIMIT 5
  `;

  const recentApproved = recentResult.rows.filter(
    r => r.status === 'approved' || r.status === 'merged'
  ).length;

  let trend = 'stable';
  if (recentApproved >= 4) trend = 'improving';
  if (recentApproved <= 1) trend = 'needs attention';

  return {
    totalPRs: total,
    approvalRate: Math.round(approvalRate),
    recentTrend: trend,
  };
}
