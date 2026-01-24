import { useState, useMemo, useCallback } from 'react';

export interface RevenueStream {
  id: string;
  name: string;
  type: 'subscription' | 'one-time' | 'commission' | 'advertising' | 'freemium';
  currentRevenue: number;
  projectedGrowthRate: number;
  isActive: boolean;
}

export interface RevenueKPI {
  totalRevenue: number;
  monthlyRecurringRevenue: number;
  averageRevenuePerUser: number;
  customerLifetimeValue: number;
  churnRate: number;
  growthRate: number;
}

export interface RevenueProjection {
  month: string;
  projected: number;
  conservative: number;
  optimistic: number;
}

interface UseRevenueCalculationsProps {
  revenueStreams?: RevenueStream[];
  totalUsers?: number;
  activeSubscribers?: number;
  averageSubscriptionPrice?: number;
}

export function useRevenueCalculations({
  revenueStreams = [],
  totalUsers = 0,
  activeSubscribers = 0,
  averageSubscriptionPrice = 0
}: UseRevenueCalculationsProps = {}) {
  const [projectionPeriod, setProjectionPeriod] = useState(12);
  const [churnRate, setChurnRate] = useState(5); // 5% monthly churn
  const [conversionRate, setConversionRate] = useState(2); // 2% free to paid conversion

  // Revenue stream templates for quick setup
  const revenueStreamTemplates = [
    {
      name: 'SaaS Subscriptions',
      type: 'subscription' as const,
      description: 'Monthly/yearly subscription plans',
      estimatedRevenue: 50000
    },
    {
      name: 'Marketplace Commission',
      type: 'commission' as const,
      description: '5-15% commission on transactions',
      estimatedRevenue: 25000
    },
    {
      name: 'Premium Features',
      type: 'freemium' as const,
      description: 'Paid upgrades and add-ons',
      estimatedRevenue: 15000
    },
    {
      name: 'API Access',
      type: 'subscription' as const,
      description: 'Pay-per-use or tiered API pricing',
      estimatedRevenue: 20000
    },
    {
      name: 'Enterprise Licenses',
      type: 'one-time' as const,
      description: 'One-time enterprise software licenses',
      estimatedRevenue: 100000
    },
    {
      name: 'Advertising Revenue',
      type: 'advertising' as const,
      description: 'Display ads and sponsored content',
      estimatedRevenue: 10000
    }
  ];

  // Calculate current KPIs
  const kpis = useMemo((): RevenueKPI => {
    const totalRevenue = revenueStreams
      .filter(stream => stream.isActive)
      .reduce((sum, stream) => sum + stream.currentRevenue, 0);

    const monthlyRecurringRevenue = revenueStreams
      .filter(stream => stream.isActive && stream.type === 'subscription')
      .reduce((sum, stream) => sum + stream.currentRevenue, 0);

    const averageRevenuePerUser = totalUsers > 0 ? totalRevenue / totalUsers : 0;
    
    const customerLifetimeValue = averageSubscriptionPrice > 0 && churnRate > 0 
      ? averageSubscriptionPrice / (churnRate / 100) 
      : 0;

    const growthRate = revenueStreams.length > 0
      ? revenueStreams.reduce((sum, stream) => sum + stream.projectedGrowthRate, 0) / revenueStreams.length
      : 0;

    return {
      totalRevenue,
      monthlyRecurringRevenue,
      averageRevenuePerUser,
      customerLifetimeValue,
      churnRate,
      growthRate
    };
  }, [revenueStreams, totalUsers, averageSubscriptionPrice, churnRate]);

  // Generate revenue projections
  const projections = useMemo((): RevenueProjection[] => {
    const projections: RevenueProjection[] = [];
    const currentDate = new Date();

    for (let i = 0; i < projectionPeriod; i++) {
      const futureDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + i);
      const monthName = futureDate.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short' 
      });

      let projectedRevenue = 0;
      
      revenueStreams.forEach(stream => {
        if (!stream.isActive) return;
        
        const monthlyGrowth = stream.projectedGrowthRate / 100;
        const compoundGrowth = Math.pow(1 + monthlyGrowth, i);
        
        switch (stream.type) {
          case 'subscription':
            // Account for churn in subscription revenue
            const churnFactor = Math.pow(1 - churnRate / 100, i);
            const newSubscribers = totalUsers * (conversionRate / 100) * compoundGrowth;
            projectedRevenue += (stream.currentRevenue * churnFactor) + (newSubscribers * averageSubscriptionPrice);
            break;
          
          case 'commission':
            // Commission grows with platform usage
            projectedRevenue += stream.currentRevenue * compoundGrowth;
            break;
          
          case 'advertising':
            // Ad revenue grows with user base
            projectedRevenue += stream.currentRevenue * Math.pow(1.05, i); // 5% monthly growth
            break;
          
          default:
            projectedRevenue += stream.currentRevenue * compoundGrowth;
        }
      });

      projections.push({
        month: monthName,
        projected: Math.round(projectedRevenue),
        conservative: Math.round(projectedRevenue * 0.7), // 30% reduction for conservative
        optimistic: Math.round(projectedRevenue * 1.5)   // 50% increase for optimistic
      });
    }

    return projections;
  }, [revenueStreams, projectionPeriod, churnRate, conversionRate, totalUsers, averageSubscriptionPrice]);

  // Add new revenue stream
  const addRevenueStream = useCallback((stream: Omit<RevenueStream, 'id'>) => {
    return {
      ...stream,
      id: `stream-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
  }, []);

  // Calculate break-even point
  const breakEvenAnalysis = useMemo(() => {
    const totalRevenue = kpis.totalRevenue;
    const assumedCosts = totalRevenue * 0.6; // Assume 60% cost ratio
    const netRevenue = totalRevenue - assumedCosts;
    const monthsToBreakEven = netRevenue > 0 ? 0 : Math.ceil(Math.abs(netRevenue) / (totalRevenue * 0.1));

    return {
      monthlyBurnRate: assumedCosts,
      netRevenue,
      monthsToBreakEven,
      breakEvenRevenue: assumedCosts
    };
  }, [kpis.totalRevenue]);

  // Revenue optimization suggestions
  const optimizationSuggestions = useMemo(() => {
    const suggestions = [];

    if (kpis.churnRate > 10) {
      suggestions.push({
        type: 'retention',
        priority: 'high',
        suggestion: 'High churn rate detected. Focus on customer retention strategies.',
        impact: 'Could increase MRR by 20-30%'
      });
    }

    if (conversionRate < 5) {
      suggestions.push({
        type: 'conversion',
        priority: 'medium',
        suggestion: 'Low conversion rate. Optimize onboarding and pricing strategy.',
        impact: 'Could double subscription revenue'
      });
    }

    const subscriptionRevenue = revenueStreams
      .filter(s => s.type === 'subscription' && s.isActive)
      .reduce((sum, s) => sum + s.currentRevenue, 0);

    if (subscriptionRevenue < kpis.totalRevenue * 0.3) {
      suggestions.push({
        type: 'recurring',
        priority: 'high',
        suggestion: 'Low recurring revenue. Consider subscription-based features.',
        impact: 'More predictable revenue stream'
      });
    }

    return suggestions;
  }, [kpis, conversionRate, revenueStreams]);

  // Scenario modeling
  const runScenario = useCallback((scenarioParams: {
    userGrowth?: number;
    pricingChange?: number;
    newRevenueStream?: number;
    churnImprovement?: number;
  }) => {
    const baseRevenue = kpis.totalRevenue;
    let projectedRevenue = baseRevenue;

    if (scenarioParams.userGrowth) {
      projectedRevenue *= (1 + scenarioParams.userGrowth / 100);
    }

    if (scenarioParams.pricingChange) {
      projectedRevenue *= (1 + scenarioParams.pricingChange / 100);
    }

    if (scenarioParams.newRevenueStream) {
      projectedRevenue += scenarioParams.newRevenueStream;
    }

    if (scenarioParams.churnImprovement) {
      const churnImpact = kpis.monthlyRecurringRevenue * (scenarioParams.churnImprovement / 100);
      projectedRevenue += churnImpact;
    }

    return {
      currentRevenue: baseRevenue,
      projectedRevenue: Math.round(projectedRevenue),
      improvement: Math.round(((projectedRevenue - baseRevenue) / baseRevenue) * 100)
    };
  }, [kpis]);

  return {
    kpis,
    projections,
    revenueStreamTemplates,
    breakEvenAnalysis,
    optimizationSuggestions,
    projectionPeriod,
    setProjectionPeriod,
    churnRate,
    setChurnRate,
    conversionRate,
    setConversionRate,
    addRevenueStream,
    runScenario
  };
}