'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import {
  FileCheck,
  Activity,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  FolderOpen,
  DollarSign,
  Play,
  Code,
  BarChart3,
  Users,
} from 'lucide-react';

interface DashboardStats {
  filesNeedingApproval: number;
  activeSessions: number;
  issues: number;
  prsThisWeek: number;
  prsTrend: number;
  successRate: number;
  activeProjects: number;
  estimatedCost: number;
}

interface ActivityItem {
  id: string;
  type: string;
  agent: string;
  action: string;
  detail: string;
  sessionId?: number;
  timestamp: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, activityRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch('/api/dashboard/activity'),
      ]);

      const statsData = await statsRes.json();
      const activityData = await activityRes.json();

      if (statsData.success) setStats(statsData.stats);
      if (activityData.success) setActivities(activityData.activities);

      setLoading(false);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-[#00FF41] font-mono">Loading dashboard...</div>
      </div>
    );
  }

  const hasActions =
    (stats?.filesNeedingApproval || 0) > 0 ||
    (stats?.issues || 0) > 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#00FF41] font-mono">
            Command Center
          </h1>
          <p className="text-sm text-[#E0E0E0]/60 mt-1">
            Real-time overview of your AI team
          </p>
        </div>
        <div className="text-xs text-[#E0E0E0]/40 font-mono">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Action Required Section */}
      <div>
        <h2 className="text-sm font-bold text-[#00FF41] mb-3 font-mono uppercase tracking-wider flex items-center gap-2">
          <AlertCircle size={16} />
          Action Required
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Files Need Approval */}
          <Link
            href="/dashboard/pr-review"
            className={`
              block p-6 rounded-lg border transition-all
              ${
                (stats?.filesNeedingApproval || 0) > 0
                  ? 'bg-yellow-500/5 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.15)] hover:shadow-[0_0_20px_rgba(234,179,8,0.25)]'
                  : 'bg-[#1A1A1A] border-[#00FF41]/20 hover:border-[#00FF41]/40'
              }
            `}
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className={`
                p-3 rounded-lg
                ${
                  (stats?.filesNeedingApproval || 0) > 0
                    ? 'bg-yellow-500/10'
                    : 'bg-[#00FF41]/10'
                }
              `}
              >
                <FileCheck
                  size={24}
                  className={
                    (stats?.filesNeedingApproval || 0) > 0
                      ? 'text-yellow-400'
                      : 'text-[#00FF41]'
                  }
                />
              </div>
              <div className="text-right">
                <div
                  className={`
                  text-3xl font-bold font-mono
                  ${
                    (stats?.filesNeedingApproval || 0) > 0
                      ? 'text-yellow-400'
                      : 'text-[#00FF41]'
                  }
                `}
                >
                  {stats?.filesNeedingApproval || 0}
                </div>
                <div className="text-xs text-[#E0E0E0]/60 mt-1">files</div>
              </div>
            </div>
            <div className="font-mono text-sm text-[#E0E0E0]">
              Files Need Approval
            </div>
            <div className="text-xs text-[#E0E0E0]/60 mt-1">
              {(stats?.filesNeedingApproval || 0) > 0
                ? 'Review code before deployment'
                : 'All clear'}
            </div>
          </Link>

          {/* Active Sessions */}
          <div
            className={`
              p-6 rounded-lg border transition-all
              ${
                (stats?.activeSessions || 0) > 0
                  ? 'bg-[#00FF41]/5 border-[#00FF41]/30'
                  : 'bg-[#1A1A1A] border-[#00FF41]/20'
              }
            `}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 rounded-lg bg-[#00FF41]/10">
                <Activity size={24} className="text-[#00FF41]" />
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold font-mono text-[#00FF41]">
                  {stats?.activeSessions || 0}
                </div>
                <div className="text-xs text-[#E0E0E0]/60 mt-1">sessions</div>
              </div>
            </div>
            <div className="font-mono text-sm text-[#E0E0E0]">
              Active Sessions
            </div>
            <div className="text-xs text-[#E0E0E0]/60 mt-1">
              Agents working now
            </div>
          </div>

          {/* Issues */}
          <div
            className={`
              p-6 rounded-lg border transition-all
              ${
                (stats?.issues || 0) > 0
                  ? 'bg-red-500/5 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
                  : 'bg-[#1A1A1A] border-[#00FF41]/20'
              }
            `}
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className={`
                p-3 rounded-lg
                ${(stats?.issues || 0) > 0 ? 'bg-red-500/10' : 'bg-[#00FF41]/10'}
              `}
              >
                <AlertCircle
                  size={24}
                  className={
                    (stats?.issues || 0) > 0 ? 'text-red-400' : 'text-[#00FF41]'
                  }
                />
              </div>
              <div className="text-right">
                <div
                  className={`
                  text-3xl font-bold font-mono
                  ${(stats?.issues || 0) > 0 ? 'text-red-400' : 'text-[#00FF41]'}
                `}
                >
                  {stats?.issues || 0}
                </div>
                <div className="text-xs text-[#E0E0E0]/60 mt-1">issues</div>
              </div>
            </div>
            <div className="font-mono text-sm text-[#E0E0E0]">
              Failed Builds
            </div>
            <div className="text-xs text-[#E0E0E0]/60 mt-1">
              {(stats?.issues || 0) > 0
                ? 'Needs attention'
                : 'All systems operational'}
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Overview */}
      <div>
        <h2 className="text-sm font-bold text-[#00FF41] mb-3 font-mono uppercase tracking-wider flex items-center gap-2">
          <BarChart3 size={16} />
          Metrics Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* PRs This Week */}
          <div className="p-6 rounded-lg bg-[#1A1A1A] border border-[#00FF41]/20">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-mono text-[#E0E0E0]/60">
                PRs This Week
              </div>
              {stats?.prsTrend !== undefined && stats.prsTrend !== 0 && (
                <div
                  className={`
                  flex items-center gap-1 text-xs font-mono
                  ${stats.prsTrend > 0 ? 'text-green-400' : 'text-red-400'}
                `}
                >
                  {stats.prsTrend > 0 ? (
                    <TrendingUp size={14} />
                  ) : (
                    <TrendingDown size={14} />
                  )}
                  {Math.abs(Math.round(stats.prsTrend))}%
                </div>
              )}
            </div>
            <div className="text-3xl font-bold font-mono text-[#00FF41]">
              {stats?.prsThisWeek || 0}
            </div>
          </div>

          {/* Success Rate */}
          <div className="p-6 rounded-lg bg-[#1A1A1A] border border-[#00FF41]/20">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-mono text-[#E0E0E0]/60">
                Success Rate
              </div>
              <CheckCircle size={16} className="text-[#00FF41]" />
            </div>
            <div className="text-3xl font-bold font-mono text-[#00FF41]">
              {stats?.successRate || 0}%
            </div>
          </div>

          {/* Active Projects */}
          <div className="p-6 rounded-lg bg-[#1A1A1A] border border-[#00FF41]/20">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-mono text-[#E0E0E0]/60">
                Active Projects
              </div>
              <FolderOpen size={16} className="text-[#00FF41]" />
            </div>
            <div className="text-3xl font-bold font-mono text-[#00FF41]">
              {stats?.activeProjects || 0}
            </div>
          </div>

          {/* Estimated Cost */}
          <div className="p-6 rounded-lg bg-[#1A1A1A] border border-[#00FF41]/20">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-mono text-[#E0E0E0]/60">
                Cost This Month
              </div>
              <DollarSign size={16} className="text-[#00FF41]" />
            </div>
            <div className="text-3xl font-bold font-mono text-[#00FF41]">
              ${(stats?.estimatedCost || 0).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity Feed */}
        <div className="lg:col-span-2">
          <h2 className="text-sm font-bold text-[#00FF41] mb-3 font-mono uppercase tracking-wider flex items-center gap-2">
            <Activity size={16} />
            Recent Activity
          </h2>
          <div className="bg-[#1A1A1A] border border-[#00FF41]/20 rounded-lg overflow-hidden">
            {activities.length === 0 ? (
              <div className="p-8 text-center text-[#E0E0E0]/60 text-sm">
                No recent activity
              </div>
            ) : (
              <div className="divide-y divide-[#00FF41]/10">
                {activities.map((activity) => (
                  <div key={activity.id} className="p-4 hover:bg-[#00FF41]/5 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#00FF41]/10 flex items-center justify-center">
                        <span className="text-[#00FF41] text-xs font-bold">
                          {activity.agent.substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm text-[#00FF41]">
                            {activity.agent}
                          </span>
                          <span className="text-xs text-[#E0E0E0]/40">
                            {formatDistanceToNow(new Date(activity.timestamp))}{' '}
                            ago
                          </span>
                        </div>
                        <div className="text-sm text-[#E0E0E0]/80">
                          {activity.action}
                        </div>
                        {activity.detail && (
                          <div className="text-xs text-[#E0E0E0]/40 mt-1 truncate font-mono">
                            {activity.detail}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-sm font-bold text-[#00FF41] mb-3 font-mono uppercase tracking-wider">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              href="/"
              className="block p-4 rounded-lg bg-[#00FF41]/10 border border-[#00FF41]/30 hover:bg-[#00FF41]/20 transition-all group"
            >
              <div className="flex items-center gap-3">
                <Play size={20} className="text-[#00FF41]" />
                <div>
                  <div className="font-mono text-sm text-[#00FF41] font-bold">
                    Start New Project
                  </div>
                  <div className="text-xs text-[#E0E0E0]/60">
                    Begin agent session
                  </div>
                </div>
              </div>
            </Link>

            <Link
              href="/dashboard/pr-review"
              className="block p-4 rounded-lg bg-[#1A1A1A] border border-[#00FF41]/20 hover:border-[#00FF41]/40 transition-all"
            >
              <div className="flex items-center gap-3">
                <Code size={20} className="text-[#00FF41]" />
                <div>
                  <div className="font-mono text-sm text-[#E0E0E0]">
                    Review Code
                  </div>
                  <div className="text-xs text-[#E0E0E0]/60">
                    Approve PRs
                  </div>
                </div>
              </div>
            </Link>

            <Link
              href="/dashboard/analytics"
              className="block p-4 rounded-lg bg-[#1A1A1A] border border-[#00FF41]/20 hover:border-[#00FF41]/40 transition-all"
            >
              <div className="flex items-center gap-3">
                <BarChart3 size={20} className="text-[#00FF41]" />
                <div>
                  <div className="font-mono text-sm text-[#E0E0E0]">
                    View Analytics
                  </div>
                  <div className="text-xs text-[#E0E0E0]/60">
                    Performance metrics
                  </div>
                </div>
              </div>
            </Link>

            <Link
              href="/dashboard/team"
              className="block p-4 rounded-lg bg-[#1A1A1A] border border-[#00FF41]/20 hover:border-[#00FF41]/40 transition-all"
            >
              <div className="flex items-center gap-3">
                <Users size={20} className="text-[#00FF41]" />
                <div>
                  <div className="font-mono text-sm text-[#E0E0E0]">
                    Manage Team
                  </div>
                  <div className="text-xs text-[#E0E0E0]/60">
                    Configure agents
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
