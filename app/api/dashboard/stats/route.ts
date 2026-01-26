import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET() {
  try {
    // Files needing approval
    let filesNeedingApproval = 0;
    try {
      const filesResult = await sql`
        SELECT COUNT(*) as count
        FROM generated_files
        WHERE status = 'pending_approval'
      `;
      filesNeedingApproval = parseInt(filesResult.rows[0]?.count || '0');
    } catch (error) {
      // Table might not exist yet
      filesNeedingApproval = 0;
    }

    // Active sessions
    const sessionsResult = await sql`
      SELECT COUNT(*) as count
      FROM collaboration_sessions
      WHERE status = 'active'
    `;
    const activeSessions = parseInt(sessionsResult.rows[0]?.count || '0');

    // Issues (failed builds)
    const issuesResult = await sql`
      SELECT COUNT(*) as count
      FROM collaboration_sessions
      WHERE status = 'failed'
    `;
    const issues = parseInt(issuesResult.rows[0]?.count || '0');

    // PRs this week
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const prsThisWeekResult = await sql`
      SELECT COUNT(*) as count
      FROM pr_feedback
      WHERE created_at >= ${weekAgo.toISOString()}
    `;
    const prsThisWeek = parseInt(prsThisWeekResult.rows[0]?.count || '0');

    const prsLastWeekResult = await sql`
      SELECT COUNT(*) as count
      FROM pr_feedback
      WHERE created_at >= ${twoWeeksAgo.toISOString()}
      AND created_at < ${weekAgo.toISOString()}
    `;
    const prsLastWeek = parseInt(prsLastWeekResult.rows[0]?.count || '0');

    const prsTrend = prsLastWeek > 0
      ? ((prsThisWeek - prsLastWeek) / prsLastWeek) * 100
      : 0;

    // Success rate (merged/total)
    const successResult = await sql`
      SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN status IN ('approved', 'merged') THEN 1 END) as merged
      FROM pr_feedback
    `;
    const total = parseInt(successResult.rows[0]?.total || '0');
    const merged = parseInt(successResult.rows[0]?.merged || '0');
    const successRate = total > 0 ? Math.round((merged / total) * 100) : 0;

    // Active projects
    const projectsResult = await sql`
      SELECT COUNT(*) as count
      FROM projects
      WHERE status = 'active'
    `;
    const activeProjects = parseInt(projectsResult.rows[0]?.count || '0');

    // Estimated cost (from api_usage if exists)
    let estimatedCost = 0;
    try {
      const costResult = await sql`
        SELECT SUM(estimated_cost) as total
        FROM api_usage
        WHERE created_at >= ${new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()}
      `;
      estimatedCost = parseFloat(costResult.rows[0]?.total || '0');
    } catch (error) {
      // Table might not exist
      estimatedCost = 0;
    }

    return NextResponse.json({
      success: true,
      stats: {
        filesNeedingApproval,
        activeSessions,
        issues,
        prsThisWeek,
        prsTrend,
        successRate,
        activeProjects,
        estimatedCost,
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
