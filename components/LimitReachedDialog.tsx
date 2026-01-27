'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LimitInfo {
  type: 'tokens' | 'cost' | 'requests' | 'time';
  current: number;
  limit: number;
  resetTime?: string;
  resetIn?: number; // seconds
}

interface LimitReachedDialogProps {
  isOpen: boolean;
  onClose: () => void;
  limitInfo: LimitInfo;
  title?: string;
  message?: string;
  onUpgrade?: () => void;
  onRetry?: () => void;
  showUpgrade?: boolean;
  className?: string;
}

export function LimitReachedDialog({
  isOpen,
  onClose,
  limitInfo,
  title,
  message,
  onUpgrade,
  onRetry,
  showUpgrade = false,
  className
}: LimitReachedDialogProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    if (!limitInfo.resetIn) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const resetTime = now + (limitInfo.resetIn! * 1000);
      const diff = resetTime - now;

      if (diff <= 0) {
        setTimeLeft('Ready to retry');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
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

  const getTypeLabel = () => {
    switch (limitInfo.type) {
      case 'tokens': return 'Token';
      case 'cost': return 'Cost';
      case 'requests': return 'Request';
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className={cn(
        "w-full max-w-md bg-[#1A1A1A] border-[#2A2A2A] shadow-2xl",
        "animate-slide-in terminal-overlay",
        className
      )}>
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-[#FF0040]/20 border-2 border-[#FF0040]/30 flex items-center justify-center">
              <span className="text-2xl">{getTypeIcon()}</span>
            </div>
          </div>
          <CardTitle className="text-xl font-bold text-[#E0E0E0] terminal-glow">
            {title || `${getTypeLabel()} Limit Reached`}
          </CardTitle>
          <CardDescription className="text-[#B0B0B0] mt-2">
            {message || `You've reached your ${getTypeLabel().toLowerCase()} limit. Please wait for reset or upgrade your plan.`}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Usage Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#808080]">Current Usage</span>
              <span className="text-[#E0E0E0] font-mono">
                {formatValue(limitInfo.current)} / {formatValue(limitInfo.limit)}
              </span>
            </div>
            <div className="w-full bg-[#0A0A0A] rounded-full h-3 overflow-hidden border border-[#2A2A2A]">
              <div
                className="h-full bg-gradient-to-r from-[#FF0040] to-[#FF0040]/80 transition-all duration-1000 terminal-glow"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <div className="text-center text-xs text-[#808080] font-mono">
              {percentage.toFixed(1)}% used
            </div>
          </div>

          {/* Reset Timer */}
          {limitInfo.resetIn && timeLeft && (
            <div className="bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg p-4 text-center">
              <div className="text-xs text-[#808080] mb-1">Resets in</div>
              <div className="text-lg font-mono text-[#00FF41] terminal-glow animate-pulse-soft">
                {timeLeft}
              </div>
            </div>
          )}

          {/* Reset Time */}
          {limitInfo.resetTime && (
            <div className="bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg p-4 text-center">
              <div className="text-xs text-[#808080] mb-1">Next reset</div>
              <div className="text-sm font-mono text-[#00D4FF]">
                {limitInfo.resetTime}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            {showUpgrade && onUpgrade && (
              <Button
                onClick={onUpgrade}
                className="flex-1 bg-gradient-to-r from-[#00FF41] to-[#00D4FF] text-black font-bold hover:opacity-90 terminal-glow"
              >
                Upgrade Plan
              </Button>
            )}
            {onRetry && (
              <Button
                onClick={onRetry}
                variant="outline"
                className="flex-1 border-[#2A2A2A] text-[#E0E0E0] hover:bg-[#2A2A2A] hover:text-[#00FF41]"
                disabled={timeLeft && timeLeft !== 'Ready to retry'}
              >
                Retry
              </Button>
            )}
            <Button
              onClick={onClose}
              variant="ghost"
              className="flex-1 text-[#808080] hover:text-[#E0E0E0] hover:bg-[#2A2A2A]"
            >
              Close
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}