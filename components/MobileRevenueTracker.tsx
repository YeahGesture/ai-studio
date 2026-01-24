import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, DollarSign, Target, Calendar, Plus } from 'lucide-react';

interface RevenueData {
  id: string;
  title: string;
  amount: number;
  target: number;
  period: string;
  change: number;
  color: string;
}

interface RevenueStream {
  id: string;
  name: string;
  description: string;
  currentRevenue: number;
  projectedRevenue: number;
  status: 'active' | 'planning' | 'paused';
}

const MobileRevenueTracker: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const revenueData: RevenueData[] = [
    {
      id: '1',
      title: 'Monthly Revenue',
      amount: 45680,
      target: 50000,
      period: 'This Month',
      change: 12.5,
      color: 'bg-blue-500'
    },
    {
      id: '2',
      title: 'Weekly Revenue',
      amount: 11420,
      target: 12500,
      period: 'This Week',
      change: -3.2,
      color: 'bg-green-500'
    },
    {
      id: '3',
      title: 'Daily Revenue',
      amount: 1630,
      target: 1800,
      period: 'Today',
      change: 8.7,
      color: 'bg-purple-500'
    }
  ];

  const revenueStreams: RevenueStream[] = [
    {
      id: '1',
      name: 'SaaS Subscriptions',
      description: 'Monthly recurring revenue from software subscriptions',
      currentRevenue: 25000,
      projectedRevenue: 35000,
      status: 'active'
    },
    {
      id: '2',
      name: 'Consulting Services',
      description: 'One-time consulting and implementation services',
      currentRevenue: 15000,
      projectedRevenue: 20000,
      status: 'active'
    },
    {
      id: '3',
      name: 'Digital Products',
      description: 'Online courses, templates, and digital downloads',
      currentRevenue: 5680,
      projectedRevenue: 12000,
      status: 'planning'
    },
    {
      id: '4',
      name: 'Affiliate Marketing',
      description: 'Commission-based revenue from partner referrals',
      currentRevenue: 0,
      projectedRevenue: 8000,
      status: 'planning'
    }
  ];

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && activeTab < revenueData.length - 1) {
      setActiveTab(activeTab + 1);
    }
    if (isRightSwipe && activeTab > 0) {
      setActiveTab(activeTab - 1);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getProgressPercentage = (current: number, target: number): number => {
    return Math.min((current / target) * 100, 100);
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'planning':
        return 'bg-yellow-100 text-yellow-800';
      case 'paused':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        left: activeTab * scrollRef.current.offsetWidth,
        behavior: 'smooth'
      });
    }
  }, [activeTab]);

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 pb-8">
        <h1 className="text-xl font-bold mb-2">Revenue Tracker</h1>
        <p className="text-blue-100 text-sm">Swipe to navigate between metrics</p>
      </div>

      {/* Revenue Cards - Swipeable */}
      <div className="relative -mt-4 mb-6">
        <div
          ref={scrollRef}
          className="flex overflow-x-auto scrollbar-hide px-4 space-x-4"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {revenueData.map((data, index) => (
            <div
              key={data.id}
              className="flex-shrink-0 w-80 bg-white rounded-xl shadow-lg p-6 border"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-3 h-8 rounded-full ${data.color}`}></div>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  {data.period}
                </span>
              </div>
              
              <h3 className="text-gray-600 text-sm font-medium mb-1">{data.title}</h3>
              <div className="text-2xl font-bold text-gray-900 mb-2">
                {formatCurrency(data.amount)}
              </div>
              
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-1">
                  {data.change > 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  )}
                  <span className={`text-sm font-medium ${
                    data.change > 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {data.change > 0 ? '+' : ''}{data.change}%
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  Target: {formatCurrency(data.target)}
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="mb-2">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span>{getProgressPercentage(data.amount, data.target).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${data.color}`}
                    style={{ width: `${getProgressPercentage(data.amount, data.target)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Navigation Dots */}
        <div className="flex justify-center mt-4 space-x-2">
          {revenueData.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === activeTab ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Revenue Streams Section */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Revenue Streams</h2>
          <button className="flex items-center space-x-1 text-blue-600 text-sm font-medium">
            <Plus className="w-4 h-4" />
            <span>Add Stream</span>
          </button>
        </div>

        <div className="space-y-3">
          {revenueStreams.map((stream) => (
            <div key={stream.id} className="bg-white border rounded-lg p-4 shadow-sm">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-1">{stream.name}</h3>
                  <p className="text-xs text-gray-500 mb-2">{stream.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(stream.status)}`}>
                  {stream.status}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex space-x-4">
                  <div>
                    <div className="text-xs text-gray-500">Current</div>
                    <div className="font-semibold text-gray-900">
                      {formatCurrency(stream.currentRevenue)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Projected</div>
                    <div className="font-semibold text-blue-600">
                      {formatCurrency(stream.projectedRevenue)}
                    </div>
                  </div>
                </div>
                
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mt-6 mb-8">
        <h3 className="text-sm font-medium text-gray-500 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          <button className="flex items-center space-x-2 bg-blue-50 text-blue-700 p-3 rounded-lg font-medium">
            <DollarSign className="w-5 h-5" />
            <span>Add Revenue</span>
          </button>
          <button className="flex items-center space-x-2 bg-purple-50 text-purple-700 p-3 rounded-lg font-medium">
            <Target className="w-5 h-5" />
            <span>Set Goals</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileRevenueTracker;