'use client';

import { useState, useEffect, useCallback } from 'react';
import { LimitReachedDialog, LimitReachedBanner, LimitStatusIndicator, useLimitStatus, LimitInfo } from '@/components/LimitReached';

interface LimitManagerProps {
  /** Whether to show persistent indicators in the UI */
  showIndicators?: boolean;
  /** Whether to auto-show dialogs on limit reached */
  autoShowDialogs?: boolean;
  /** Custom upgrade handler */
  onUpgrade?: () => void;
  /** Custom retry handler */
  onRetry?: () => void;
  /** Position for indicators */
  indicatorPosition?: 'header' | 'sidebar' | 'floating';
  /** Whether to show banners inline */
  showBanners?: boolean;
  /** Callback when limit status changes */
  onLimitStatusChange?: (limitInfo: LimitInfo, isAtLimit: boolean) => void;
}

export function LimitManager({
  showIndicators = true,
  autoShowDialogs = true,
  onUpgrade,
  onRetry,
  indicatorPosition = 'header',
  showBanners = true,
  onLimitStatusChange
}: LimitManagerProps) {
  const [activeLimits, setActiveLimits] = useState<LimitInfo[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [currentDialog, setCurrentDialog] = useState<LimitInfo | null>(null);
  const [dismissedBanners, setDismissedBanners] = useState<Set<string>>(new Set());
  
  // Mock data - in real app, this would come from API
  const [mockLimits] = useState<LimitInfo[]>([
    {
      type: 'tokens',
      current: 95000,
      limit: 100000,
      resetTime: 'Today 6:00 PM',
      resetIn: 3600
    },
    {
      type: 'cost',
      current: 14.85,
      limit: 15.00,
      resetTime: 'Tomorrow 12:00 AM',
      resetIn: 7200
    },
    {
      type: 'requests',
      current: 1000,
      limit: 1000,
      resetTime: 'Today 3:00 PM',
      resetIn: 300
    }
  ]);

  // Load active limits on mount
  useEffect(() => {
    loadActiveLimits();
    const interval = setInterval(loadActiveLimits, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  const loadActiveLimits = async () => {
    try {
      // In a real app, this would be an API call
      // const res = await fetch('/api/limits/active');
      // const data = await res.json();
      
      // For demo, use mock data
      const warningLimits = mockLimits.filter(limit => {
        const percentage = (limit.current / limit.limit) * 100;
        return percentage > 80; // Show limits above 80%
      });
      
      setActiveLimits(warningLimits);
      
      // Check for newly reached limits
      warningLimits.forEach(limit => {
        const percentage = (limit.current / limit.limit) * 100;
        const isAtLimit = percentage >= 100;
        
        // Trigger callback
        onLimitStatusChange?.(limit, isAtLimit);
        
        // Auto-show dialog for critical limits
        if (autoShowDialogs && isAtLimit && !showDialog) {
          setCurrentDialog(limit);
          setShowDialog(true);
        }
      });
    } catch (error) {
      console.error('Failed to load active limits:', error);
    }
  };

  const handleUpgrade = useCallback(() => {
    if (onUpgrade) {
      onUpgrade();
    } else {
      // Default upgrade behavior - redirect to pricing
      window.open('/pricing', '_blank');
    }
  }, [onUpgrade]);

  const handleRetry = useCallback((limitType: string) => {
    if (onRetry) {
      onRetry();
    } else {
      // Default retry behavior - reload the page
      window.location.reload();
    }
  }, [onRetry]);

  const handleDismissBanner = useCallback((limitType: string) => {
    setDismissedBanners(prev => new Set([...prev, limitType]));
  }, []);

  // Get indicator style based on position
  const getIndicatorStyle = () => {
    switch (indicatorPosition) {
      case 'floating':
        return 'fixed top-4 right-4 z-50 flex flex-col gap-2';
      case 'sidebar':
        return 'flex flex-col gap-2 p-4';
      case 'header':
      default:
        return 'flex items-center gap-2';
    }
  };

  return (
    <>
      {/* Status Indicators */}
      {showIndicators && activeLimits.length > 0 && (
        <div className={getIndicatorStyle()}>
          {activeLimits.map((limit) => (
            <LimitStatusIndicator
              key={`${limit.type}-indicator`}
              limitInfo={limit}
              showDetails={indicatorPosition === 'floating'}
            />
          ))}
        </div>
      )}

      {/* Banner Alerts */}
      {showBanners && activeLimits.map((limit) => {
        const bannerId = `${limit.type}-banner`;
        if (dismissedBanners.has(bannerId)) return null;
        
        const percentage = (limit.current / limit.limit) * 100;
        const isAtLimit = percentage >= 100;
        const isWarning = percentage > 80 && percentage < 95;
        
        if (!isWarning && !isAtLimit) return null;
        
        return (
          <LimitReachedBanner
            key={bannerId}
            limitInfo={limit}
            variant={isAtLimit ? 'error' : 'warning'}
            message={
              isAtLimit
                ? `${limit.type === 'tokens' ? 'Token' : limit.type === 'cost' ? 'Cost' : limit.type === 'requests' ? 'Request' : 'Time'} limit exceeded. Functionality may be limited until reset.`
                : `You're approaching your ${limit.type} limit. Consider upgrading to avoid interruption.`
            }
            onUpgrade={handleUpgrade}
            onDismiss={() => handleDismissBanner(bannerId)}
          />
        );
      })}

      {/* Dialog Modal */}
      <LimitReachedDialog
        isOpen={showDialog && currentDialog !== null}
        onClose={() => {
          setShowDialog(false);
          setCurrentDialog(null);
        }}
        limitInfo={currentDialog || mockLimits[0]}
        title="Limit Exceeded"
        message="You've reached a usage limit. Please wait for reset or upgrade your plan to continue."
        onUpgrade={handleUpgrade}
        onRetry={() => {
          if (currentDialog) {
            handleRetry(currentDialog.type);
          }
          setShowDialog(false);
          setCurrentDialog(null);
        }}
        showUpgrade={true}
      />
    </>
  );
}

// Wrapper hook for easier integration
export function useLimitManager(options: Omit<LimitManagerProps, 'children'> = {}) {
  const [hasActiveLimits, setHasActiveLimits] = useState(false);
  const [criticalLimits, setCriticalLimits] = useState<LimitInfo[]>([]);
  
  const handleLimitStatusChange = useCallback((limitInfo: LimitInfo, isAtLimit: boolean) => {
    setHasActiveLimits(true);
    
    if (isAtLimit) {
      setCriticalLimits(prev => {
        const exists = prev.find(l => l.type === limitInfo.type);
        if (!exists) {
          return [...prev, limitInfo];
        }
        return prev.map(l => l.type === limitInfo.type ? limitInfo : l);
      });
    }
    
    options.onLimitStatusChange?.(limitInfo, isAtLimit);
  }, [options]);
  
  return {
    LimitManagerComponent: () => (
      <LimitManager 
        {...options}
        onLimitStatusChange={handleLimitStatusChange}
      />
    ),
    hasActiveLimits,
    criticalLimits,
    clearCriticalLimits: () => setCriticalLimits([])
  };
}