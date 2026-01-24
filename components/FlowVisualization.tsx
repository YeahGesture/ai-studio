import React, { useState } from 'react';

interface FlowStage {
  id: string;
  name: string;
  users: number;
  conversionRate: number;
  revenue: number;
  color: string;
}

interface FlowVisualizationProps {
  className?: string;
}

const FlowVisualization: React.FC<FlowVisualizationProps> = ({ className = '' }) => {
  const [selectedStage, setSelectedStage] = useState<string | null>(null);

  const flowStages: FlowStage[] = [
    {
      id: 'visitors',
      name: 'Website Visitors',
      users: 100000,
      conversionRate: 100,
      revenue: 0,
      color: 'bg-blue-500'
    },
    {
      id: 'leads',
      name: 'Lead Generation',
      users: 15000,
      conversionRate: 15,
      revenue: 0,
      color: 'bg-indigo-500'
    },
    {
      id: 'qualified',
      name: 'Qualified Leads',
      users: 6000,
      conversionRate: 40,
      revenue: 0,
      color: 'bg-purple-500'
    },
    {
      id: 'trial',
      name: 'Free Trial',
      users: 3000,
      conversionRate: 50,
      revenue: 0,
      color: 'bg-pink-500'
    },
    {
      id: 'paying',
      name: 'Paying Customers',
      users: 900,
      conversionRate: 30,
      revenue: 89999,
      color: 'bg-green-500'
    },
    {
      id: 'upsell',
      name: 'Premium Upgrade',
      users: 270,
      conversionRate: 30,
      revenue: 134999,
      color: 'bg-emerald-500'
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getStageWidth = (users: number, maxUsers: number) => {
    return Math.max((users / maxUsers) * 100, 20);
  };

  const maxUsers = Math.max(...flowStages.map(stage => stage.users));
  const totalRevenue = flowStages.reduce((sum, stage) => sum + stage.revenue, 0);

  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Customer Journey Flow</h2>
        <div className="flex items-center justify-between">
          <p className="text-gray-600">Revenue optimization through conversion funnel</p>
          <div className="bg-green-100 px-4 py-2 rounded-lg">
            <span className="text-sm font-medium text-green-800">Total Revenue</span>
            <div className="text-xl font-bold text-green-900">{formatCurrency(totalRevenue)}</div>
          </div>
        </div>
      </div>

      {/* Flow Stages */}
      <div className="space-y-4">
        {flowStages.map((stage, index) => (
          <div key={stage.id} className="relative">
            {/* Connection Line */}
            {index < flowStages.length - 1 && (
              <div className="absolute left-1/2 top-full transform -translate-x-1/2 w-0.5 h-4 bg-gray-300 z-10"></div>
            )}
            
            {/* Stage Card */}
            <div
              className={`relative p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer ${
                selectedStage === stage.id
                  ? 'border-blue-500 shadow-lg transform scale-105'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
              onClick={() => setSelectedStage(selectedStage === stage.id ? null : stage.id)}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className={`w-4 h-4 rounded-full ${stage.color}`}></div>
                  <h3 className="text-lg font-semibold text-gray-900">{stage.name}</h3>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-600">
                    {stage.conversionRate}% conversion
                  </span>
                  {stage.revenue > 0 && (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-medium">
                      {formatCurrency(stage.revenue)}
                    </span>
                  )}
                </div>
              </div>

              {/* Visual Flow Bar */}
              <div className="relative">
                <div className="w-full bg-gray-200 rounded-full h-8 overflow-hidden">
                  <div
                    className={`h-full ${stage.color} transition-all duration-500 flex items-center justify-center text-white text-sm font-medium`}
                    style={{ width: `${getStageWidth(stage.users, maxUsers)}%` }}
                  >
                    {formatNumber(stage.users)} users
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {selectedStage === stage.id && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <span className="text-sm text-gray-600">Active Users</span>
                      <div className="text-xl font-bold text-gray-900">{formatNumber(stage.users)}</div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Conversion Rate</span>
                      <div className="text-xl font-bold text-gray-900">{stage.conversionRate}%</div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Stage Revenue</span>
                      <div className="text-xl font-bold text-green-600">
                        {stage.revenue > 0 ? formatCurrency(stage.revenue) : 'N/A'}
                      </div>
                    </div>
                  </div>
                  
                  {/* Revenue Optimization Suggestions */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-900 mb-2">Revenue Opportunities</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      {stage.id === 'visitors' && (
                        <>
                          <li>• Implement lead magnets to capture 20% more emails</li>
                          <li>• A/B test landing pages for higher conversion rates</li>
                        </>
                      )}
                      {stage.id === 'leads' && (
                        <>
                          <li>• Email nurture sequences to improve qualification</li>
                          <li>• Personalized content based on user behavior</li>
                        </>
                      )}
                      {stage.id === 'qualified' && (
                        <>
                          <li>• Free consultation calls to increase trial signups</li>
                          <li>• Demo scheduling with personalized value props</li>
                        </>
                      )}
                      {stage.id === 'trial' && (
                        <>
                          <li>• In-app onboarding to showcase key features</li>
                          <li>• Usage-based triggers for upgrade prompts</li>
                        </>
                      )}
                      {stage.id === 'paying' && (
                        <>
                          <li>• Feature usage analytics to identify upsell opportunities</li>
                          <li>• Customer success touchpoints for retention</li>
                        </>
                      )}
                      {stage.id === 'upsell' && (
                        <>
                          <li>• Enterprise features for scaling businesses</li>
                          <li>• Annual billing discounts and incentives</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Metrics */}
      <div className="mt-8 grid grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <span className="text-sm text-blue-600">Customer LTV</span>
          <div className="text-2xl font-bold text-blue-900">$2,499</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <span className="text-sm text-purple-600">CAC Payback</span>
          <div className="text-2xl font-bold text-purple-900">3.2 months</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <span className="text-sm text-green-600">Revenue Growth</span>
          <div className="text-2xl font-bold text-green-900">+24% MoM</div>
        </div>
      </div>
    </div>
  );
};

export default FlowVisualization;