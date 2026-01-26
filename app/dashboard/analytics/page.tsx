'use client';

import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format } from 'date-fns';

interface AnalyticsData {
  totalPRs: number;
  mergedPRs: number;
  closedPRs: number;
  activeProjects: number;
  totalCost: number;
  prActivityData: Array<{ date: string; count: number }>;
  agentPerformance: Array<{ agent: string; prs: number }>;
  successRateData: Array<{ date: string; rate: number }>;
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`/api/analytics?range=${timeRange}`);
      const result = await response.json();
      setData(result.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12 text-[#00FF41]">
        Loading analytics...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12 text-[#E0E0E0]/60">
        No analytics data available
      </div>
    );
  }

  const successRate = data.totalPRs > 0
    ? Math.round((data.mergedPRs / data.totalPRs) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#00FF41] font-mono">
            Analytics Dashboard
          </h2>
          <p className="text-sm text-[#E0E0E0]/60 mt-1">
            Track your AI team's performance
          </p>
        </div>

        {/* Time Range Selector */}
        <div className="flex gap-2">
          {['7d', '30d', '90d'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range as any)}
              className={`
                px-4 py-2 rounded font-mono text-sm border transition-colors
                ${
                  timeRange === range
                    ? 'bg-[#00FF41]/10 border-[#00FF41] text-[#00FF41]'
                    : 'bg-[#1A1A1A] border-[#00FF41]/30 text-[#E0E0E0] hover:border-[#00FF41]/60'
                }
              `}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6">
          <div className="text-sm text-[#E0E0E0]/60 mb-2">Total PRs</div>
          <div className="text-3xl font-bold text-[#00FF41] font-mono">
            {data.totalPRs}
          </div>
        </div>

        <div className="bg-[#1A1A1A] border border-green-500/30 rounded-lg p-6">
          <div className="text-sm text-[#E0E0E0]/60 mb-2">Merged PRs</div>
          <div className="text-3xl font-bold text-green-400 font-mono">
            {data.mergedPRs}
          </div>
        </div>

        <div className="bg-[#1A1A1A] border border-blue-500/30 rounded-lg p-6">
          <div className="text-sm text-[#E0E0E0]/60 mb-2">Success Rate</div>
          <div className="text-3xl font-bold text-blue-400 font-mono">
            {successRate}%
          </div>
        </div>

        <div className="bg-[#1A1A1A] border border-purple-500/30 rounded-lg p-6">
          <div className="text-sm text-[#E0E0E0]/60 mb-2">Active Projects</div>
          <div className="text-3xl font-bold text-purple-400 font-mono">
            {data.activeProjects}
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PR Activity Chart */}
        <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6">
          <h3 className="text-lg font-bold text-[#00FF41] mb-4 font-mono">
            PR Activity Over Time
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.prActivityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00FF41" opacity={0.1} />
              <XAxis
                dataKey="date"
                stroke="#E0E0E0"
                tick={{ fill: '#E0E0E0', fontSize: 12 }}
              />
              <YAxis stroke="#E0E0E0" tick={{ fill: '#E0E0E0', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A0A0A',
                  border: '1px solid #00FF41',
                  borderRadius: '4px',
                }}
                labelStyle={{ color: '#00FF41' }}
                itemStyle={{ color: '#E0E0E0' }}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#00FF41"
                strokeWidth={2}
                dot={{ fill: '#00FF41', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Agent Performance Chart */}
        <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6">
          <h3 className="text-lg font-bold text-[#00FF41] mb-4 font-mono">
            Agent Performance
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.agentPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00FF41" opacity={0.1} />
              <XAxis
                dataKey="agent"
                stroke="#E0E0E0"
                tick={{ fill: '#E0E0E0', fontSize: 12 }}
              />
              <YAxis stroke="#E0E0E0" tick={{ fill: '#E0E0E0', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A0A0A',
                  border: '1px solid #00FF41',
                  borderRadius: '4px',
                }}
                labelStyle={{ color: '#00FF41' }}
                itemStyle={{ color: '#E0E0E0' }}
              />
              <Bar dataKey="prs" fill="#00FF41" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6">
        {/* Success Rate Trend */}
        <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6">
          <h3 className="text-lg font-bold text-[#00FF41] mb-4 font-mono">
            Success Rate Trend
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.successRateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00FF41" opacity={0.1} />
              <XAxis
                dataKey="date"
                stroke="#E0E0E0"
                tick={{ fill: '#E0E0E0', fontSize: 12 }}
              />
              <YAxis
                stroke="#E0E0E0"
                tick={{ fill: '#E0E0E0', fontSize: 12 }}
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A0A0A',
                  border: '1px solid #00FF41',
                  borderRadius: '4px',
                }}
                labelStyle={{ color: '#00FF41' }}
                itemStyle={{ color: '#E0E0E0' }}
              />
              <Line
                type="monotone"
                dataKey="rate"
                stroke="#00FF41"
                strokeWidth={2}
                dot={{ fill: '#00FF41', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cost Tracking (Placeholder) */}
      <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6">
        <h3 className="text-lg font-bold text-[#00FF41] mb-4 font-mono">
          API Cost Tracking
        </h3>
        <div className="text-center py-8">
          <p className="text-[#E0E0E0]/60 mb-2">Cost tracking coming soon</p>
          <p className="text-sm text-[#E0E0E0]/40">
            We'll track Anthropic API usage and costs per project
          </p>
          <div className="mt-6 inline-block px-6 py-3 bg-[#0A0A0A] border border-[#00FF41]/30 rounded">
            <div className="text-sm text-[#E0E0E0]/60">Estimated Total Cost</div>
            <div className="text-2xl font-bold text-[#00FF41] font-mono mt-1">
              ${data.totalCost.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
