import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export interface EnhancedDashboardStats {
  // Overview metrics
  overview: {
    filesNeedingApproval: number;
    activeSessions: number;
    issues: number;
    successRate: number;
    totalProjects: number;
  };
  
  // Time-based metrics
  activity: {
    prsThisWeek: number;
    prsLastWeek: number;
    prsTrend: number;
    deploymentsThisWeek: number;
    avgResponseTime: number;
    peakUsageHour: number;
  };
  
  // Resource metrics
  resources: {
    estimatedCost: number;
    costTrend: number;
    tokensUsed: number;
    storageUsed: number;
    activeAgents: number;
    queuedTasks: number;
  };
  
  // Health metrics
  health: {
    systemStatus: 'healthy' | 'warning' | 'critical';
    lastBackup: string | null;
    uptime: number;
    errorRate: number;
    responseTimeP95: number;
  };
  
  // Mobile-specific metrics (smaller dataset)
  mobileSummary: {
    criticalAlerts: number;
    todayActivity: number;
    quickActions: Array<{
      id: string;
      title: string;
      description: string;
      urgency: 'low' | 'medium' | 'high';
      count?: number;
    }>;
  };
}

// Initialize tables for enhanced stats
async function initializeTables() {
  try {
    // System health table
    await sql`
      CREATE TABLE IF NOT EXISTS system_health (
        id SERIAL PRIMARY KEY,
        status VARCHAR(20) DEFAULT 'healthy',
        uptime_seconds BIGINT DEFAULT 0,
        error_rate DECIMAL DEFAULT 0.0,
        response_time_p95 INTEGER DEFAULT 0,
        last_backup TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Resource usage table
    await sql`
      CREATE TABLE IF NOT EXISTS resource_usage (
        id SERIAL PRIMARY KEY,
        tokens_used BIGINT DEFAULT 0,
        storage_used_mb INTEGER DEFAULT 0,
        estimated_cost DECIMAL DEFAULT 0.0,
        period_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        period_end TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Task queue table
    await sql`
      CREATE TABLE IF NOT EXISTS task_queue (
        id SERIAL PRIMARY KEY,
        task_type VARCHAR(50) NOT NULL,
        status VARCHAR(20) DEFAULT 'queued',
        priority INTEGER DEFAULT 1,
        agent_id INTEGER,
        project_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        started_at TIMESTAMP,
        completed_at TIMESTAMP
      )
    `;

    // Deployments table
    await sql`
      CREATE TABLE IF NOT EXISTS deployments (
        id SERIAL PRIMARY KEY,
        project_id INTEGER,
        status VARCHAR(20) NOT NULL,
        environment VARCHAR(50) DEFAULT 'production',
        commit_hash VARCHAR(40),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP
      )
    `;

  } catch (error) {
    console.error('Error initializing enhanced stats tables:', error);
  }
}

export async function GET() {
  try {
    await initializeTables();

    // Initialize date ranges
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const twoWeeksAgo = new Date(now);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    // Overview metrics
    const [filesResult, sessionsResult, issuesResult, projectsResult, successResult] = await Promise.allSettled([
      sql`SELECT COUNT(*) as count FROM generated_files WHERE status = 'pending_approval'`.catch(() => ({ rows: [{ count: '0' }] })),
      sql`SELECT COUNT(*) as count FROM collaboration_sessions WHERE status = 'active'`,
      sql`SELECT COUNT(*) as count FROM collaboration_sessions WHERE status = 'failed'`,
      sql`SELECT COUNT(*) as count FROM projects WHERE status = 'active'`,
      sql`
        SELECT
          COUNT(*) as total,
          COUNT(CASE WHEN status IN ('approved', 'merged') THEN 1 END) as merged
        FROM pr_feedback
      `,
    ]);

    const overview = {
      filesNeedingApproval: filesResult.status === 'fulfilled' ? parseInt(filesResult.value.rows[0]?.count || '0') : 0,
      activeSessions: sessionsResult.status === 'fulfilled' ? parseInt(sessionsResult.value.rows[0]?.count || '0') : 0,
      issues: issuesResult.status === 'fulfilled' ? parseInt(issuesResult.value.rows[0]?.count || '0') : 0,
      totalProjects: projectsResult.status === 'fulfilled' ? parseInt(projectsResult.value.rows[0]?.count || '0') : 0,
      successRate: successResult.status === 'fulfilled' ? (() => {
        const total = parseInt(successResult.value.rows[0]?.total || '0');
        const merged = parseInt(successResult.value.rows[0]?.merged || '0');
        return total > 0 ? Math.round((merged / total) * 100) : 0;
      })() : 0,
    };

    // Activity metrics
    const [prsThisWeekResult, prsLastWeekResult, deploymentsResult, responseTimeResult] = await Promise.allSettled([
      sql`SELECT COUNT(*) as count FROM pr_feedback WHERE created_at >= ${weekAgo.toISOString()}`,
      sql`SELECT COUNT(*) as count FROM pr_feedback WHERE created_at >= ${twoWeeksAgo.toISOString()} AND created_at < ${weekAgo.toISOString()}`,
      sql`SELECT COUNT(*) as count FROM deployments WHERE created_at >= ${weekAgo.toISOString()}`.catch(() => ({ rows: [{ count: '0' }] })),
      sql`SELECT AVG(response_time_p95) as avg_time FROM system_health WHERE created_at >= ${weekAgo.toISOString()}`.catch(() => ({ rows: [{ avg_time: '100' }] })),
    ]);

    const prsThisWeek = prsThisWeekResult.status === 'fulfilled' ? parseInt(prsThisWeekResult.value.rows[0]?.count || '0') : 0;
    const prsLastWeek = prsLastWeekResult.status === 'fulfilled' ? parseInt(prsLastWeekResult.value.rows[0]?.count || '0') : 0;
    const prsTrend = prsLastWeek > 0 ? ((prsThisWeek - prsLastWeek) / prsLastWeek) * 100 : 0;

    const activity = {
      prsThisWeek,
      prsLastWeek,
      prsTrend,
      deploymentsThisWeek: deploymentsResult.status === 'fulfilled' ? parseInt(deploymentsResult.value.rows[0]?.count || '0') : 0,
      avgResponseTime: responseTimeResult.status === 'fulfilled' ? parseInt(responseTimeResult.value.rows[0]?.avg_time || '100') : 100,
      peakUsageHour: new Date().getHours(), // Simplified - could be calculated from actual usage
    };

    // Resource metrics
    const [costResult, tokensResult, storageResult, agentsResult, queueResult] = await Promise.allSettled([
      sql`SELECT SUM(estimated_cost) as total FROM api_usage WHERE created_at >= ${monthStart.toISOString()}`.catch(() => ({ rows: [{ total: '0' }] })),
      sql`SELECT SUM(tokens_used) as total FROM resource_usage WHERE period_start >= ${monthStart.toISOString()}`.catch(() => ({ rows: [{ total: '0' }] })),
      sql`SELECT SUM(storage_used_mb) as total FROM resource_usage WHERE period_start >= ${weekAgo.toISOString()}`.catch(() => ({ rows: [{ total: '0' }] })),
      sql`SELECT COUNT(*) as count FROM agents WHERE status = 'active'`,
      sql`SELECT COUNT(*) as count FROM task_queue WHERE status = 'queued'`.catch(() => ({ rows: [{ count: '0' }] })),
    ]);

    const currentCost = costResult.status === 'fulfilled' ? parseFloat(costResult.value.rows[0]?.total || '0') : 0;
    const lastMonthStart = new Date(monthStart);
    lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
    
    const lastMonthCostResult = await sql`SELECT SUM(estimated_cost) as total FROM api_usage WHERE created_at >= ${lastMonthStart.toISOString()} AND created_at < ${monthStart.toISOString()}`.catch(() => ({ rows: [{ total: '0' }] }));
    const lastMonthCost = parseFloat(lastMonthCostResult.rows[0]?.total || '0');
    const costTrend = lastMonthCost > 0 ? ((currentCost - lastMonthCost) / lastMonthCost) * 100 : 0;

    const resources = {
      estimatedCost: currentCost,
      costTrend,
      tokensUsed: tokensResult.status === 'fulfilled' ? parseInt(tokensResult.value.rows[0]?.total || '0') : 0,
      storageUsed: storageResult.status === 'fulfilled' ? parseInt(storageResult.value.rows[0]?.total || '0') : 0,
      activeAgents: agentsResult.status === 'fulfilled' ? parseInt(agentsResult.value.rows[0]?.count || '0') : 0,
      queuedTasks: queueResult.status === 'fulfilled' ? parseInt(queueResult.value.rows[0]?.count || '0') : 0,
    };

    // Health metrics
    const healthResult = await sql`
      SELECT 
        status, 
        uptime_seconds, 
        error_rate, 
        response_time_p95,
        last_backup
      FROM system_health 
      ORDER BY created_at DESC 
      LIMIT 1
    `.catch(() => ({ rows: [] }));

    const health = {
      systemStatus: (healthResult.rows[0]?.status as 'healthy' | 'warning' | 'critical') || 'healthy',
      lastBackup: healthResult.rows[0]?.last_backup?.toISOString() || null,
      uptime: parseInt(healthResult.rows[0]?.uptime_seconds || '0'),
      errorRate: parseFloat(healthResult.rows[0]?.error_rate || '0'),
      responseTimeP95: parseInt(healthResult.rows[0]?.response_time_p95 || '100'),
    };

    // Mobile summary with quick actions
    const todayActivityResult = await sql`
      SELECT COUNT(*) as count 
      FROM (
        SELECT created_at FROM pr_feedback WHERE created_at >= ${todayStart.toISOString()}
        UNION ALL
        SELECT created_at FROM collaboration_sessions WHERE created_at >= ${todayStart.toISOString()}
      ) as today_activity
    `;

    const criticalAlerts = overview.issues + (overview.filesNeedingApproval > 5 ? 1 : 0) + (health.systemStatus !== 'healthy' ? 1 : 0);
    
    const quickActions = [
      {
        id: 'review_files',
        title: 'Review Files',
        description: 'Files awaiting approval',
        urgency: overview.filesNeedingApproval > 3 ? 'high' as const : overview.filesNeedingApproval > 0 ? 'medium' as const : 'low' as const,
        count: overview.filesNeedingApproval,
      },
      {
        id: 'check_sessions',
        title: 'Active Sessions',
        description: 'Monitor ongoing work',
        urgency: overview.activeSessions > 10 ? 'high' as const : overview.activeSessions > 0 ? 'medium' as const : 'low' as const,
        count: overview.activeSessions,
      },
      {
        id: 'resolve_issues',
        title: 'Fix Issues',
        description: 'System problems',
        urgency: overview.issues > 0 ? 'high' as const : 'low' as const,
        count: overview.issues,
      },
    ].filter(action => action.count > 0);

    const mobileSummary = {
      criticalAlerts,
      todayActivity: parseInt(todayActivityResult.rows[0]?.count || '0'),
      quickActions,
    };

    const enhancedStats: EnhancedDashboardStats = {
      overview,
      activity,
      resources,
      health,
      mobileSummary,
    };

    return NextResponse.json({
      success: true,
      stats: enhancedStats,
      timestamp: now.toISOString(),
    });

  } catch (error) {
    console.error('Enhanced dashboard stats error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}