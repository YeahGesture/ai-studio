import React, { useState, useCallback, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Calculator, TrendingUp, DollarSign, Users, Target, Calendar, Settings, Save, Download, RotateCcw } from 'lucide-react';

interface RevenueStream {
  id: string;
  name: string;
  type: 'subscription' | 'one-time' | 'usage' | 'commission';
  baseAmount: number;
  growthRate: number;
  churnRate?: number;
  unitPrice?: number;
  volume?: number;
  enabled: boolean;
}

interface Scenario {
  id: string;
  name: string;
  description: string;
  revenueStreams: RevenueStream[];
  marketingSpend: number;
  customerAcquisitionCost: number;
  conversionRate: number;
  createdAt: string;
}

interface ProjectionData {
  month: string;
  monthIndex: number;
  totalRevenue: number;
  subscriptionRevenue: number;
  oneTimeRevenue: number;
  usageRevenue: number;
  commissionRevenue: number;
  customers: number;
  churn: number;
}

const ScenarioPlanner: React.FC = () => {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [projectionData, setProjectionData] = useState<ProjectionData[]>([]);
  const [timeHorizon, setTimeHorizon] = useState(12);
  const [isEditing, setIsEditing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Default revenue streams template
  const defaultRevenueStreams: RevenueStream[] = [
    {
      id: '1',
      name: 'SaaS Subscriptions',
      type: 'subscription',
      baseAmount: 5000,
      growthRate: 15,
      churnRate: 5,
      enabled: true
    },
    {
      id: '2',
      name: 'Enterprise Contracts',
      type: 'one-time',
      baseAmount: 50000,
      growthRate: 10,
      enabled: true
    },
    {
      id: '3',
      name: 'API Usage Fees',
      type: 'usage',
      baseAmount: 2000,
      growthRate: 25,
      unitPrice: 0.10,
      volume: 20000,
      enabled: false
    },
    {
      id: '4',
      name: 'Marketplace Commission',
      type: 'commission',
      baseAmount: 8000,
      growthRate: 20,
      enabled: false
    }
  ];

  // Initialize with a default scenario
  useEffect(() => {
    const defaultScenario: Scenario = {
      id: 'default',
      name: 'Base Case',
      description: 'Conservative growth scenario',
      revenueStreams: defaultRevenueStreams,
      marketingSpend: 10000,
      customerAcquisitionCost: 150,
      conversionRate: 3.5,
      createdAt: new Date().toISOString()
    };

    setScenarios([defaultScenario]);
    setActiveScenario(defaultScenario);
  }, []);

  // Calculate projections whenever scenario changes
  useEffect(() => {
    if (activeScenario) {
      calculateProjections();
    }
  }, [activeScenario, timeHorizon]);

  const calculateProjections = useCallback(() => {
    if (!activeScenario) return;

    const projections: ProjectionData[] = [];
    let cumulativeCustomers = 1000; // Starting customer base

    for (let month = 1; month <= timeHorizon; month++) {
      const monthlyGrowthFactor = month / 12;
      let totalRevenue = 0;
      let subscriptionRevenue = 0;
      let oneTimeRevenue = 0;
      let usageRevenue = 0;
      let commissionRevenue = 0;

      // Calculate revenue for each enabled stream
      activeScenario.revenueStreams.forEach(stream => {
        if (!stream.enabled) return;

        const growthMultiplier = Math.pow(1 + stream.growthRate / 100, monthlyGrowthFactor);
        let monthlyRevenue = stream.baseAmount * growthMultiplier;

        // Apply churn for subscriptions
        if (stream.type === 'subscription' && stream.churnRate) {
          const churnMultiplier = Math.pow(1 - stream.churnRate / 100, monthlyGrowthFactor);
          monthlyRevenue *= churnMultiplier;
        }

        // Usage-based revenue calculation
        if (stream.type === 'usage' && stream.unitPrice && stream.volume) {
          const volumeGrowth = Math.pow(1.1, monthlyGrowthFactor);
          monthlyRevenue = stream.unitPrice * stream.volume * volumeGrowth;
        }

        totalRevenue += monthlyRevenue;

        // Categorize revenue by type
        switch (stream.type) {
          case 'subscription':
            subscriptionRevenue += monthlyRevenue;
            break;
          case 'one-time':
            oneTimeRevenue += monthlyRevenue;
            break;
          case 'usage':
            usageRevenue += monthlyRevenue;
            break;
          case 'commission':
            commissionRevenue += monthlyRevenue;
            break;
        }
      });

      // Customer growth calculation
      const newCustomers = (activeScenario.marketingSpend / activeScenario.customerAcquisitionCost) * (activeScenario.conversionRate / 100);
      cumulativeCustomers += newCustomers * (1 + monthlyGrowthFactor * 0.1);

      const churnRate = activeScenario.revenueStreams.find(s => s.type === 'subscription')?.churnRate || 0;
      const churn = cumulativeCustomers * (churnRate / 100) * monthlyGrowthFactor;

      projections.push({
        month: new Date(2024, month - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        monthIndex: month,
        totalRevenue: Math.round(totalRevenue),
        subscriptionRevenue: Math.round(subscriptionRevenue),
        oneTimeRevenue: Math.round(oneTimeRevenue),
        usageRevenue: Math.round(usageRevenue),
        commissionRevenue: Math.round(commissionRevenue),
        customers: Math.round(cumulativeCustomers),
        churn: Math.round(churn)
      });
    }

    setProjectionData(projections);
  }, [activeScenario, timeHorizon]);

  const createNewScenario = () => {
    const newScenario: Scenario = {
      id: Date.now().toString(),
      name: `Scenario ${scenarios.length + 1}`,
      description: 'New scenario',
      revenueStreams: [...defaultRevenueStreams],
      marketingSpend: 10000,
      customerAcquisitionCost: 150,
      conversionRate: 3.5,
      createdAt: new Date().toISOString()
    };

    setScenarios([...scenarios, newScenario]);
    setActiveScenario(newScenario);
    setIsEditing(true);
  };

  const updateRevenueStream = (streamId: string, updates: Partial<RevenueStream>) => {
    if (!activeScenario) return;

    const updatedScenario = {
      ...activeScenario,
      revenueStreams: activeScenario.revenueStreams.map(stream =>
        stream.id === streamId ? { ...stream, ...updates } : stream
      )
    };

    setActiveScenario(updatedScenario);
    setScenarios(scenarios.map(s => s.id === activeScenario.id ? updatedScenario : s));
  };

  const updateScenarioParams = (updates: Partial<Pick<Scenario, 'marketingSpend' | 'customerAcquisitionCost' | 'conversionRate' | 'name' | 'description'>>) => {
    if (!activeScenario) return;

    const updatedScenario = { ...activeScenario, ...updates };
    setActiveScenario(updatedScenario);
    setScenarios(scenarios.map(s => s.id === activeScenario.id ? updatedScenario : s));
  };

  const totalProjectedRevenue = projectionData.reduce((sum, data) => sum + data.totalRevenue, 0);
  const averageMonthlyRevenue = totalProjectedRevenue / timeHorizon;
  const finalMonthCustomers = projectionData[projectionData.length - 1]?.customers || 0;

  return (
    <div className="w-full max-w-7xl mx-auto p-6 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Calculator className="text-blue-600" size={32} />
            Revenue Scenario Planner
          </h1>
          <p className="text-gray-600 mt-2">Model different revenue scenarios and forecast your growth trajectory</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Settings size={16} />
            Settings
          </button>
          <button
            onClick={createNewScenario}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Target size={16} />
            New Scenario
          </button>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <label className="text-sm font-medium text-gray-700">Active Scenario:</label>
          <select
            value={activeScenario?.id || ''}
            onChange={(e) => setActiveScenario(scenarios.find(s => s.id === e.target.value) || null)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {scenarios.map(scenario => (
              <option key={scenario.id} value={scenario.id}>
                {scenario.name} - {scenario.description}
              </option>
            ))}
          </select>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg"
          >
            {isEditing ? 'View Mode' : 'Edit Mode'}
          </button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold">${(totalProjectedRevenue / 1000).toFixed(0)}K</p>
            </div>
            <DollarSign size={24} className="text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Avg Monthly</p>
              <p className="text-2xl font-bold">${(averageMonthlyRevenue / 1000).toFixed(0)}K</p>
            </div>
            <TrendingUp size={24} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Final Customers</p>
              <p className="text-2xl font-bold">{(finalMonthCustomers / 1000).toFixed(1)}K</p>
            </div>
            <Users size={24} className="text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Time Horizon</p>
              <p className="text-2xl font-bold">{timeHorizon}M</p>
            </div>
            <Calendar size={24} className="text-orange-200" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Streams Configuration */}
        <div className="lg:col-span-1">
          <div className="bg-gray-50 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-6">Revenue Streams</h2>
            
            {activeScenario?.revenueStreams.map((stream) => (
              <div key={stream.id} className="bg-white rounded-lg p-4 mb-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">{stream.name}</h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={stream.enabled}
                      onChange={(e) => updateRevenueStream(stream.id, { enabled: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-11 h-6 rounded-full transition-colors ${stream.enabled ? 'bg-blue-600' : 'bg-gray-300'}`}>
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform ${stream.enabled ? 'translate-x-5' : 'translate-x-0.5'} mt-0.5`} />
                    </div>
                  </label>
                </div>

                {stream.enabled && isEditing && (
                  <div className="space-y-3">
                    <div>