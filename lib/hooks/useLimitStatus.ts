'use client';

import { useState, useEffect, useCallback } from 'react';

export interface LimitInfo {
  type: 'tokens' | 'cost' | 'requests' | 'time';
  current: number;
  limit: number;
  resetTime?: string;
  resetIn?: number; // seconds until reset
}

export interface LimitStatus {
  percentage: number;
  isWarning: boolean; // >80%
  isDanger: boolean;  // >95%
  isAtLimit: boolean; // >=100%
  timeUntilReset?: string;
  canRetry: boolean;
}

export interface UseLimitStatusOptions {
  warningThreshold?: number; // default: 80
  dangerThreshold?: number;  // default: 95
  pollInterval?: number;     // default: 30000ms
  autoRefresh?: boolean;     // default: true
}

export function useLimitStatus(
  initialLimitInfo: LimitInfo,
  options: UseLimitStatusOptions = {}
) {
  const {
    warningThreshold = 80,
    dangerThreshold = 95,
    pollInterval = 30000,
    autoRefresh = true
  } = options;

  const [limitInfo, setLimitInfo] = useState<LimitInfo>(initialLimitInfo);
  const [timeUntilReset, setTimeUntilReset] = useState<string>('');

  // Calculate status based on current usage
  const calculateStatus = useCallback((info: LimitInfo): LimitStatus => {
    const percentage = Math.min((info.current / info.limit) * 100, 100);
    const isWarning = percentage > warningThreshold;
    const isDanger = percentage > dangerThreshold;
    const isAtLimit = percentage >= 100;
    
    return {
      percentage,
      isWarning,
      isDanger,
      isAtLimit,
      timeUntilReset,
      canRetry: !isAtLimit || Boolean(timeUntilReset && timeUntilReset === 'Ready to retry')
    };
  }, [warningThreshold, dangerThreshold, timeUntilReset]);

  // Update countdown timer
  useEffect(() => {
    if (!limitInfo.resetIn) {
      setTimeUntilReset('');
      return;
    }

    const startTime = Date.now();
    const endTime = startTime + (limitInfo.resetIn * 1000);

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = endTime - now;

      if (diff <= 0) {
        setTimeUntilReset('Ready to retry');
        clearInterval(interval);
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeUntilReset(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeUntilReset(`${minutes}m ${seconds}s`);
      } else {
        setTimeUntilReset(`${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [limitInfo.resetIn]);

  // Auto-refresh limit data
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(async () => {
      try {
        // This would typically fetch from your API
        // For now, we'll just update the resetIn time
        const updatedInfo = {
          ...limitInfo,
          resetIn: limitInfo.resetIn ? Math.max(0, limitInfo.resetIn - (pollInterval / 1000)) : undefined
        };
        setLimitInfo(updatedInfo);
      } catch (error) {
        console.error('Failed to refresh limit status:', error);
      }
    }, pollInterval);

    return () => clearInterval(interval);
  }, [limitInfo, pollInterval, autoRefresh]);

  // Current status
  const status = calculateStatus(limitInfo);

  // Utility functions
  const updateLimitInfo = useCallback((newInfo: Partial<LimitInfo>) => {
    setLimitInfo(prev => ({ ...prev, ...newInfo }));
  }, []);

  const resetLimit = useCallback(() => {
    setLimitInfo(prev => ({ ...prev, current: 0 }));
    setTimeUntilReset('');
  }, []);

  const incrementUsage = useCallback((amount: number) => {
    setLimitInfo(prev => ({
      ...prev,
      current: Math.min(prev.current + amount, prev.limit)
    }));
  }, []);

  const formatValue = useCallback((value: number) => {
    if (limitInfo.type === 'cost') {
      return `$${value.toFixed(2)}`;
    }
    if (limitInfo.type === 'tokens' && value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toLocaleString();
  }, [limitInfo.type]);

  const getTypeIcon = useCallback(() => {
    switch (limitInfo.type) {
      case 'tokens': return '🔤';
      case 'cost': return '💰';
      case 'requests': return '📊';
      case 'time': return '⏰';
      default: return '⚠️';
    }
  }, [limitInfo.type]);

  const getTypeLabel = useCallback(() => {
    switch (limitInfo.type) {
      case 'tokens': return 'Token';
      case 'cost': return 'Cost';
      case 'requests': return 'Request';
      case 'time': return 'Time';
      default: return 'Usage';
    }
  }, [limitInfo.type]);

  const getStatusMessage = useCallback(() => {
    if (status.isAtLimit) {
      return `${getTypeLabel()} limit reached - requests may be throttled`;
    }
    if (status.isDanger) {
      return `Approaching ${getTypeLabel().toLowerCase()} limit - consider upgrading`;
    }
    if (status.isWarning) {
      return `High ${getTypeLabel().toLowerCase()} usage - monitor closely`;
    }
    return `${getTypeLabel()} usage within normal limits`;
  }, [status, getTypeLabel]);

  return {
    limitInfo,
    status,
    timeUntilReset,
    updateLimitInfo,
    resetLimit,
    incrementUsage,
    formatValue,
    getTypeIcon,
    getTypeLabel,
    getStatusMessage
  };
}