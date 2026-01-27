'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface LimitInfo {
  type: 'tokens' | 'cost' | 'requests' | 'time';
  current: number;
  limit: number;
  resetTime?: string;
}

interface LimitStatusIndicatorProps {
  limitInfo: LimitInfo;
  showDetails?: boolean;
  className?: string;
}

export function LimitStatusIndicator({
  limitInfo,
  showDetails = false,
  className
}: LimitStatusIndicatorProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getTypeIcon = () => {
    switch (limitInfo.type) {
      case 'tokens': return '🔤';
      case 'cost': return '💰';
      case 'requests': return '📊';
      case 'time': return '⏰';
      default: return '⚠️';
    }
  };

  const getTypeLabel = () => {
    switch (limitInfo.type) {
      case 'tokens': return 'Tokens';
      case 'cost': return 'Cost';
      case 'requests': return 'Requests';
      case 'time': return 'Time';
      default: return 'Usage';
    }
  };

  const formatValue = (value: number) => {
    if (limitInfo.type === 'cost') {
      return `$${value.toFixed(2)}`;
    }
    if (limitInfo.type === 'tokens' && value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toLocaleString();
  };

  const percentage = Math.min((limitInfo.current / limitInfo.limit) * 100, 100);
  const isWarning = percentage > 80;
  const isDanger = percentage > 95;
  const isAtLimit = percentage >= 100;

  const getStatusColor = () => {
    if (isAtLimit) return 'text-[#FF0040] border-[#FF0040]/30 bg-[#FF0040]/10';
    if (isDanger) return 'text-[#FFB000] border-[#FFB000]/30 bg-[#FFB000]/10';
    if (isWarning) return 'text-[#FFB000] border-[#FFB000]/30 bg-[#FFB000]/5';
    return 'text-[#00FF41] border-[#00FF41]/30 bg-[#00FF41]/5';
  };

  const getBarColor = () => {
    if (isAtLimit) return 'bg-[#FF0040]';
    if (isDanger) return 'bg-[#FFB000]';
    if (isWarning) return 'bg-[#FFB000]';
    return 'bg-[#00FF41]';
  };

  return (
    <div 
      className={cn("relative inline-block", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main Indicator */}
      <div className={cn(
        "px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-2 transition-all cursor-pointer",
        getStatusColor(),
        isAtLimit && "animate-pulse-soft terminal-glow"
      )}>
        <span>{getTypeIcon()}</span>
        <span>{formatValue(limitInfo.current)}</span>
        {!showDetails && (
          <div className="w-8 h-1 bg-[#0A0A0A] rounded-full overflow-hidden">
            <div
              className={cn("h-full transition-all", getBarColor())}
              style={{ width: `${percentage}%` }}
            />
          </div>
        )}
        <span className="text-[#808080]">/{formatValue(limitInfo.limit)}</span>
      </div>

      {/* Detailed Tooltip */}
      {(isHovered || showDetails) && (
        <div className="absolute bottom-full left-0 mb-2 w-64 bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg shadow-xl z-50 p-3 animate-slide-in">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-bold text-[#E0E0E0]">{getTypeLabel()} Usage</h4>
            <div className={cn(
              "px-2 py-1 rounded text-xs font-mono",
              getStatusColor()
            )}>
              {percentage.toFixed(1)}%
            </div>
          </div>

          {/* Usage Bar */}
          <div className="mb-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#808080]">Current</span>
              <span className="text-[#E0E0E0] font-mono">
                {formatValue(limitInfo.current)} / {formatValue(limitInfo.limit)}
              </span>
            </div>
            <div className="w-full bg-[#0A0A0A] rounded-full h-2 overflow-hidden border border-[#2A2A2A]">
              <div
                className={cn("h-full transition-all", getBarColor())}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          {/* Status Message */}
          <div className="text-xs text-[#B0B0B0] mb-2">
            {isAtLimit && "⚠️ Limit reached - requests may be throttled"}
            {isDanger && !isAtLimit && "🚨 Approaching limit - consider upgrading"}
            {isWarning && !isDanger && "⚡ High usage - monitor closely"}
            {!isWarning && "✅ Usage within normal limits"}
          </div>

          {/* Reset Time */}
          {limitInfo.resetTime && (
            <div className="border-t border-[#2A2A2A] pt-2 mt-2 text-xs text-[#808080]">
              <div className="flex justify-between">
                <span>Next reset</span>
                <span className="text-[#00D4FF] font-mono">{limitInfo.resetTime}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}