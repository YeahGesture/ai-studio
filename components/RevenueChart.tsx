import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, Area, AreaChart } from 'recharts';

interface RevenueData {
  month: string;
  actual: number;
  projected: number;
  target: number;
}

interface RevenueSource {
  name: string;
  value: number;
  growth: number;
  color: string;
}

const RevenueChart: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState<'3M' | '6M' | '1Y' | '2Y'>('6M');
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('line');

  // Sample revenue data - replace with real data
  const revenueData: RevenueData[] = useMemo(() => [
    { month: 'Jan', actual: 45000, projected: 48000, target: 50000 },
    { month: 'Feb', actual: 52000, projected: 54000, target: 55000 },
    { month: 'Mar', actual: 48000, projected: 51000, target: 53000 },
    { month: 'Apr', actual: 61000, projected: 58000, target: 60000 },
    { month: 'May', actual: 55000, projected: 62000, target: 65000 },
    { month: 'Jun', actual: 67000, projected: 68000, target: 70000 },
    { month: 'Jul', actual: 0, projected: 72000, target: 75000 },
    { month: 'Aug', actual: 0, projected: 78000, target: 80000 },
    { month: 'Sep', actual: 0, projected: 82000, target: 85000 },
    { month: 'Oct', actual: 0, projected: 88000, target: 90000 },
    { month: 'Nov', actual: 0, projected: 92000, target: 95000 },
    { month: 'Dec', actual: 0, projected: 98000, target: 100000 },
  ], []);

  const revenueSources: RevenueSource[] = [
    { name: 'SaaS Subscriptions', value: 45000, growth: 15.2, color: '#3B82F6' },
    { name: 'Professional Services', value: 28000, growth: 8.7, color: '#10B981' },
    { name: 'API Usage', value: 18000, growth: 22.5, color: '#F59E0B' },
    { name: 'Enterprise Licenses', value: 35000, growth: 12.1, color: '#8B5CF6' },
    { name: 'Marketplace Commissions', value: 12000, growth: 18.9, color: '#EF4444' },
  ];

  const totalRevenue = revenueSources.reduce((sum, source) => sum + source.value, 0);
  const averageGrowth = revenueSources.reduce((sum, source) => sum + source.growth, 0) / revenueSources.length;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    const chartProps = {
      data: revenueData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 }
    };

    switch (chartType) {
      case 'area':
        return (
          <AreaChart {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" stroke="#6B7280" />
            <YAxis tickFormatter={formatCurrency} stroke="#6B7280" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area
              type="monotone"
              dataKey="actual"
              stackId="1"
              stroke="#3B82F6"
              fill="#3B82F6"
              fillOpacity={0.3}
              name="Actual Revenue"
            />
            <Area
              type="monotone"
              dataKey="projected"
              stackId="2"
              stroke="#10B981"
              fill="#10B981"
              fillOpacity={0.3}
              name="Projected Revenue"
            />
          </AreaChart>
        );

      case 'bar':
        return (
          <BarChart {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" stroke="#6B7280" />
            <YAxis tickFormatter={formatCurrency} stroke="#6B7280" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="actual" fill="#3B82F6" name="Actual Revenue" />
            <Bar dataKey="projected" fill="#10B981" name="Projected Revenue" />
            <Bar dataKey="target" fill="#F59E0B" name="Target Revenue" />
          </BarChart>
        );

      default:
        return (
          <LineChart {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" stroke="#6B7280" />
            <YAxis tickFormatter={formatCurrency} stroke="#6B7280" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="actual"
              stroke="#3B82F6"
              strokeWidth={3}
              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
              name="Actual Revenue"
            />
            <Line
              type="monotone"
              dataKey="projected"
              stroke="#10B981"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: '#10B981', strokeWidth: 2, r: 3 }}
              name="Projected Revenue"
            />
            <Line
              type="monotone"
              dataKey="target"
              stroke="#F59E0B"
              strokeWidth={2}
              dot={{ fill: '#F59E0B', strokeWidth: 2, r: 3 }}
              name="Target Revenue"
            />
          </LineChart>
        );
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Revenue Analytics</h2>
          <p className="text-gray-600">Track performance and forecast growth opportunities</p>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 lg:mt-0">
          {/* Chart Type Selector */}
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Chart:</label>
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value as 'line' | 'area' | 'bar')}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="line">Line</option>
              <option value="area">Area</option>
              <option value="bar">Bar</option>
            </select>
          </div>

          {/* Timeframe Selector */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['3M', '6M', '1Y', '2Y'] as const).map((timeframe) => (
              <button
                key={timeframe}
                onClick={() => setSelectedTimeframe(timeframe)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  selectedTimeframe === timeframe
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {timeframe}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4">
          <p className="text-sm font-medium text-blue-700">Current Month</p>
          <p className="text-2xl font-bold text-blue-900">{formatCurrency(67000)}</p>
          <p className="text-sm text-blue-600">+12.5% from last month</p>
        </div>
        
        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4">
          <p className="text-sm font-medium text-green-700">Projected Next Month</p>
          <p className="text-2xl font-bold text-green-900">{formatCurrency(72000)}</p>
          <p className="text-sm text-green-600">+7.5% growth expected</p>
        </div>
        
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-4">
          <p className="text-sm font-medium text-purple-700">Average Growth</p>
          <p className="text-2xl font-bold text-purple-900">{averageGrowth.toFixed(1)}%</p>
          <p className="text-sm text-purple-600">Across all revenue streams</p>
        </div>
        
        <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg p-4">
          <p className="text-sm font-medium text-orange-700">Target Gap</p>
          <p className="text-2xl font-bold text-orange-900">{formatCurrency(8000)}</p>
          <p className="text-sm text-orange-600">To reach monthly target</p>
        </div>
      </div>

      {/* Main Chart */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trends & Forecasting</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue Sources Breakdown */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Sources Analysis</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sources List */}
          <div className="space-y-3">
            {revenueSources.map((source, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: source.color }}
                  />
                  <div>
                    <p className="font-medium text-gray-900">{source.name}</p>
                    <p className="text-sm text-gray-600">
                      {formatCurrency(source.value)} • +{source.growth}%
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {((source.value / totalRevenue) * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">of total</p>
                </div>
              </div>
            ))}
          </div>

          {/* Growth Opportunities */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">💡 Growth Opportunities</h4>
            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4">
                <p className="font-medium text-gray-900">API Usage Expansion</p>
                <p className="text-sm text-gray-600">
                  Highest growth rate at 22.5%. Consider tiered pricing and usage incentives.
                </p>
              </div>
              
              <div className="border-l-4 border-green-500 pl-4">
                <p className="font-medium text-gray-900">Marketplace Strategy</p>
                <p className="text-sm text-gray-600">
                  18.9% growth. Partner with more vendors and increase commission structure.
                </p>
              </div>
              
              <div className="border-l-4 border-purple-500 pl-4">
                <p className="font-medium text-gray-900">SaaS Feature Upsells</p>
                <p className="text-sm text-gray-600">
                  Large revenue base. Focus on premium features and annual commitments.
                </p>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-white rounded-lg border">
              <p className="text-sm font-medium text-gray-900 mb-2">Projected Annual Revenue</p>
              <p className="text-3xl font-bold text-indigo-600">{formatCurrency(totalRevenue * 12 * 1.15)}</p>
              <p className="text-sm text-gray-600">Based on current growth trajectory</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueChart;