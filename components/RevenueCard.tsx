import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Calendar, Target } from 'lucide-react';

interface RevenueStream {
  id: string;
  title: string;
  description: string;
  currentRevenue: number;
  projectedRevenue: number;
  status: 'active' | 'planning' | 'paused' | 'completed';
  progress: number;
  timeframe: string;
  category: 'subscription' | 'one-time' | 'recurring' | 'commission';
  lastUpdated: string;
}

interface RevenueCardProps {
  revenueStream: RevenueStream;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const RevenueCard: React.FC<RevenueCardProps> = ({ 
  revenueStream, 
  onEdit, 
  onDelete 
}) => {
  const {
    id,
    title,
    description,
    currentRevenue,
    projectedRevenue,
    status,
    progress,
    timeframe,
    category,
    lastUpdated
  } = revenueStream;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'planning':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'subscription':
        return <Calendar className="w-4 h-4" />;
      case 'one-time':
        return <DollarSign className="w-4 h-4" />;
      case 'recurring':
        return <TrendingUp className="w-4 h-4" />;
      case 'commission':
        return <Target className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getRevenueChange = () => {
    const change = projectedRevenue - currentRevenue;
    const isPositive = change >= 0;
    return {
      amount: Math.abs(change),
      isPositive,
      percentage: currentRevenue > 0 ? (change / currentRevenue) * 100 : 0
    };
  };

  const revenueChange = getRevenueChange();

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg">
            {getCategoryIcon(category)}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-600 capitalize">{category}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(status)}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
          {(onEdit || onDelete) && (
            <div className="flex items-center space-x-1">
              {onEdit && (
                <button
                  onClick={() => onEdit(id)}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(id)}
                  className="p-1 text-gray-400 hover:text-red-600 rounded"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{description}</p>

      {/* Revenue Metrics */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Current Revenue</p>
          <p className="text-xl font-bold text-gray-900">{formatCurrency(currentRevenue)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Projected Revenue</p>
          <div className="flex items-center space-x-2">
            <p className="text-xl font-bold text-gray-900">{formatCurrency(projectedRevenue)}</p>
            {revenueChange.amount > 0 && (
              <div className={`flex items-center space-x-1 ${revenueChange.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {revenueChange.isPositive ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span className="text-sm font-medium">
                  {revenueChange.percentage.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-gray-500">Progress</p>
          <p className="text-xs text-gray-500">{progress}%</p>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span className="flex items-center space-x-1">
          <Calendar className="w-3 h-3" />
          <span>{timeframe}</span>
        </span>
        <span>Updated {new Date(lastUpdated).toLocaleDateString()}</span>
      </div>
    </div>
  );
};

export default RevenueCard;