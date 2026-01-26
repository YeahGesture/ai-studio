import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { format, subDays } from 'date-fns';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '30d';

    // Calculate date range
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const startDate = subDays(new Date(), days);

    // Total PRs from pr_feedback
    const prResult = await sql`
      SELECT COUNT(*) as total,
             COUNT(CASE WHEN status = 'merged' THEN 1 END) as merged,
             COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed
      FROM pr_feedback
      WHERE created_at >= ${startDate.toISOString()}
    `;

    const totalPRs = parseInt(prResult.rows[0].total);
    const mergedPRs = parseInt(prResult.rows[0].merged);
    const closedPRs = parseInt(prResult.rows[0].closed);

    // Active projects
    const projectsResult = await sql`
      SELECT COUNT(*) as active
      FROM projects
      WHERE status = 'active'
    `;
    const activeProjects = parseInt(projectsResult.rows[0].active);

    // PR activity over time
    const activityResult = await sql`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM pr_feedback
      WHERE created_at >= ${startDate.toISOString()}
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;

    const prActivityData = activityResult.rows.map((row) => ({
      date: format(new Date(row.date), 'MMM dd'),
      count: parseInt(row.count),
    }));

    // Agent performance (mock data for now - will need to track PR authors)
    const agentPerformance = [
      { agent: 'CEO', prs: Math.floor(totalPRs * 0.2) },
      { agent: 'Designer', prs: Math.floor(totalPRs * 0.35) },
      { agent: 'Engineer', prs: Math.floor(totalPRs * 0.45) },
    ];

    // Success rate trend (simplified)
    const successRateData = prActivityData.map((item) => ({
      date: item.date,
      rate: totalPRs > 0 ? Math.round((mergedPRs / totalPRs) * 100) : 0,
    }));

    // Total cost (mock for now)
    const totalCost = totalPRs * 0.15; // Estimate $0.15 per PR

    return NextResponse.json({
      success: true,
      data: {
        totalPRs,
        mergedPRs,
        closedPRs,
        activeProjects,
        totalCost,
        prActivityData,
        agentPerformance,
        successRateData,
      },
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
