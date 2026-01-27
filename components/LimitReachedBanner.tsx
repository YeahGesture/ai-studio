'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LimitInfo {
  type: 'tokens' | 'cost' | 'requests' | 'time';
  current: number;
  limit: number;
  resetTime?: string;
  resetIn?: number; // seconds
}

interface LimitReachedBannerProps {
  limitInfo: LimitInfo;
  message?: string;
  onUpgrade?: () => void;
  onDismiss?: () => void;
  variant?: 'warning' | 'error';
  className?: string;
}

export function LimitReachedBanner({
  limitInfo,
  message,
  onUpgrade,
  onDismiss,
  variant = 'error',
  className
}: LimitReachedBannerProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (!limitInfo.resetIn) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const resetTime = now + (limitInfo.resetIn! * 1000);
      const diff = resetTime - now;

      if (diff <= 0) {
        setTimeLeft('');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m`);
      } else if (minutes > 0) {
        setTimeLeft(`${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [limitInfo.resetIn]);

  const getTypeIcon = () => {
    switch (limitInfo.type) {
      case 'tokens': return '🔤';
      case 'cost': return '💰';
      case 'requests': return '📊';
      case 'time': return '⏰';
      default: return '⚠️';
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

  const handleDismiss = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  if (isDismissed) return null;

  const isWarning = variant === 'warning';
  const percentage = Math.min((limitInfo.current / limitInfo.limit) * 100, 100);

  return (
    <div className={cn(
      "relative border rounded-lg p-4 mb-4 terminal-overlay animate-slide-in",
      isWarning 
        ? "bg-[#FFB000]/10 border-[#FFB000]/30 text-[#FFB000]"
        : "bg-[#FF0040]/10 border-[#FF0040]/30 text-[#FF0040]",
      className
    )}>
      {/* Close Button */}
      {onDismiss && (
        <button
          onClick={handleDismiss}
          className="absolute top-2 right-2 text-[#808080] hover:text-[#E0E0E0] text-sm"
        >
          ✕
        </button>
      )}

      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm",
          isWarning 
            ? "bg-[#FFB000]/20 border border-[#FFB000]/30"
            : "bg-[#FF0040]/20 border border-[#FF0040]/30"
        )}>
          {getTypeIcon()}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-bold text-[#E0E0E0]">
              {isWarning ? 'Approaching Limit' : 'Limit Reached'}
            </h4>
            <div className="text-xs font-mono text-[#808080] bg-[#0A0A0A] px-2 py-1 rounded">
              {formatValue(limitInfo.current)} / {formatValue(limitInfo.limit)}
            </div>
          </div>

          {message && (
            <p className="text-sm text-[#B0B0B0] mb-3">
              {message}
            </p>
          )}

          {/* Usage Bar */}
          <div className="mb-3">
            <div className="w-full bg-[#0A0A0A] rounded-full h-2 overflow-hidden border border-[#2A2A2A]">
              <div
                className={cn(
                  "h-full transition-all duration-1000",
                  isWarning 
                    ? "bg-gradient-to-r from-[#FFB000] to-[#FFB000]/80"
                    : "bg-gradient-to-r from-[#FF0040] to-[#FF0040]/80 terminal-glow"
                )}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          {/* Reset Info and Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-xs text-[#808080]">
              {timeLeft && (
                <div className="flex items-center gap-1">
                  <span>Resets in</span>
                  <span className="font-mono text-[#00FF41]">{timeLeft}</span>
                </div>
              )}
              {limitInfo.resetTime && (
                <div className="flex items-center gap-1">
                  <span>Next reset</span>
                  <span className="font-mono text-[#00D4FF]">{limitInfo.resetTime}</span>
                </div>
              )}
            </div>

            {onUpgrade && (
              <Button
                onClick={onUpgrade}
                size="sm"
                className="bg-gradient-to-r from-[#00FF41] to-[#00D4FF] text-black font-bold hover:opacity-90 terminal-glow text-xs"
              >
                Upgrade
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}