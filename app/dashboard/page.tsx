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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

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
        <div className="text-primary font-mono">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary font-mono">
            Command Center
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time overview of your AI team
          </p>
        </div>
        <div className="text-xs text-muted-foreground font-mono">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Action Required Section */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-primary font-mono uppercase tracking-wider">
            Action Required
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Files Need Approval */}
          <Link href="/dashboard/pr-review">
            <Card className={`transition-all cursor-pointer hover:border-primary/50 ${
              (stats?.filesNeedingApproval || 0) > 0
                ? 'border-yellow-500/50 bg-yellow-500/5'
                : ''
            }`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg ${
                    (stats?.filesNeedingApproval || 0) > 0
                      ? 'bg-yellow-500/10'
                      : 'bg-primary/10'
                  }`}>
                    <FileCheck className={`h-6 w-6 ${
                      (stats?.filesNeedingApproval || 0) > 0
                        ? 'text-yellow-500'
                        : 'text-primary'
                    }`} />
                  </div>
                  <div className="text-right">
                    <div className={`text-3xl font-bold font-mono ${
                      (stats?.filesNeedingApproval || 0) > 0
                        ? 'text-yellow-500'
                        : 'text-primary'
                    }`}>
                      {stats?.filesNeedingApproval || 0}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">files</div>
                  </div>
                </div>
                <div className="font-mono text-sm font-semibold">
                  Files Need Approval
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {(stats?.filesNeedingApproval || 0) > 0
                    ? 'Review code before deployment'
                    : 'All clear'}
                </p>
              </CardContent>
            </Card>
          </Link>

          {/* Active Sessions */}
          <Card className={`transition-all ${
            (stats?.activeSessions || 0) > 0 ? 'border-primary/50' : ''
          }`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Activity className="h-6 w-6 text-primary" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold font-mono text-primary">
                    {stats?.activeSessions || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">sessions</div>
                </div>
              </div>
              <div className="font-mono text-sm font-semibold">
                Active Sessions
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Agents working now
              </p>
            </CardContent>
          </Card>

          {/* Issues */}
          <Card className={`transition-all ${
            (stats?.issues || 0) > 0
              ? 'border-red-500/50 bg-red-500/5'
              : ''
          }`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg ${
                  (stats?.issues || 0) > 0 ? 'bg-red-500/10' : 'bg-primary/10'
                }`}>
                  <AlertCircle className={`h-6 w-6 ${
                    (stats?.issues || 0) > 0 ? 'text-red-500' : 'text-primary'
                  }`} />
                </div>
                <div className="text-right">
                  <div className={`text-3xl font-bold font-mono ${
                    (stats?.issues || 0) > 0 ? 'text-red-500' : 'text-primary'
                  }`}>
                    {stats?.issues || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">issues</div>
                </div>
              </div>
              <div className="font-mono text-sm font-semibold">
                Failed Builds
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {(stats?.issues || 0) > 0
                  ? 'Needs attention'
                  : 'All systems operational'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Metrics Overview */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-primary font-mono uppercase tracking-wider">
            Metrics Overview
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-mono text-muted-foreground">
                  PRs This Week
                </div>
                {stats?.prsTrend !== undefined && stats.prsTrend !== 0 && (
                  <Badge variant={stats.prsTrend > 0 ? "default" : "destructive"} className="gap-1">
                    {stats.prsTrend > 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {Math.abs(Math.round(stats.prsTrend))}%
                  </Badge>
                )}
              </div>
              <div className="text-3xl font-bold font-mono text-primary">
                {stats?.prsThisWeek || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-mono text-muted-foreground">
                  Success Rate
                </div>
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              <div className="text-3xl font-bold font-mono text-primary">
                {stats?.successRate || 0}%
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-mono text-muted-foreground">
                  Active Projects
                </div>
                <FolderOpen className="h-4 w-4 text-primary" />
              </div>
              <div className="text-3xl font-bold font-mono text-primary">
                {stats?.activeProjects || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-mono text-muted-foreground">
                  Cost This Month
                </div>
                <DollarSign className="h-4 w-4 text-primary" />
              </div>
              <div className="text-3xl font-bold font-mono text-primary">
                ${(stats?.estimatedCost || 0).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity Feed */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-primary font-mono uppercase tracking-wider">
              Recent Activity
            </h2>
          </div>
          <Card>
            <CardContent className="p-0">
              {activities.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  No recent activity
                </div>
              ) : (
                <div className="divide-y">
                  {activities.map((activity) => (
                    <div key={activity.id} className="p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                            {activity.agent.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm font-semibold text-primary">
                              {activity.agent}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(activity.timestamp))}{' '}
                              ago
                            </span>
                          </div>
                          <div className="text-sm">
                            {activity.action}
                          </div>
                          {activity.detail && (
                            <div className="text-xs text-muted-foreground mt-1 truncate font-mono">
                              {activity.detail}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-sm font-bold text-primary font-mono uppercase tracking-wider mb-4">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link href="/">
              <Button className="w-full justify-start h-auto p-4" variant="default">
                <Play className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <div className="font-mono text-sm font-bold">
                    Start New Project
                  </div>
                  <div className="text-xs opacity-80 font-normal">
                    Begin agent session
                  </div>
                </div>
              </Button>
            </Link>

            <Link href="/dashboard/pr-review">
              <Button className="w-full justify-start h-auto p-4" variant="outline">
                <Code className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <div className="font-mono text-sm font-semibold">
                    Review Code
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Approve PRs
                  </div>
                </div>
              </Button>
            </Link>

            <Link href="/dashboard/analytics">
              <Button className="w-full justify-start h-auto p-4" variant="outline">
                <BarChart3 className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <div className="font-mono text-sm font-semibold">
                    View Analytics
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Performance metrics
                  </div>
                </div>
              </Button>
            </Link>

            <Link href="/dashboard/team">
              <Button className="w-full justify-start h-auto p-4" variant="outline">
                <Users className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <div className="font-mono text-sm font-semibold">
                    Manage Team
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Configure agents
                  </div>
                </div>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
