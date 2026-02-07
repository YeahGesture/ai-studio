export interface RevenueStream {
  id: string;
  name: string;
  monthlyRevenue: number;
  growthRate: number;
  startMonth: number;
  isRecurring: boolean;
  churnRate?: number;
}

export interface RevenueProjection {
  month: number;
  totalRevenue: number;
  streams: Record<string, number>;
  cumulativeRevenue: number;
}

export interface PricingTier {
  name: string;
  price: number;
  features: string[];
  estimatedUsers: number;
}

export const revenueStreams: RevenueStream[] = [
  {
    id: 'subscription',
    name: 'AI Studio Subscriptions',
    monthlyRevenue: 29.99,
    growthRate: 0.15,
    startMonth: 1,
    isRecurring: true,
    churnRate: 0.05
  },
  {
    id: 'api_usage',
    name: 'API Usage Fees',
    monthlyRevenue: 0.02,
    growthRate: 0.25,
    startMonth: 2,
    isRecurring: true
  },
  {
    id: 'enterprise',
    name: 'Enterprise Licenses',
    monthlyRevenue: 299,
    growthRate: 0.08,
    startMonth: 6,
    isRecurring: true,
    churnRate: 0.02
  },
  {
    id: 'marketplace',
    name: 'AI Template Marketplace',
    monthlyRevenue: 4.99,
    growthRate: 0.20,
    startMonth: 3,
    isRecurring: false
  },
  {
    id: 'training',
    name: 'Custom AI Training',
    monthlyRevenue: 149,
    growthRate: 0.12,
    startMonth: 8,
    isRecurring: false
  }
];

export const pricingTiers: PricingTier[] = [
  {
    name: 'Starter',
    price: 9.99,
    features: ['5 AI agents', '1,000 API calls/month', 'Basic templates'],
    estimatedUsers: 1000
  },
  {
    name: 'Pro',
    price: 29.99,
    features: ['25 AI agents', '10,000 API calls/month', 'Advanced templates', 'Custom training'],
    estimatedUsers: 500
  },
  {
    name: 'Enterprise',
    price: 299,
    features: ['Unlimited agents', 'Unlimited API calls', 'White-label solution', 'Priority support'],
    estimatedUsers: 50
  }
];

export function calculateMonthlyRevenue(
  streams: RevenueStream[],
  month: number,
  initialUsers: number = 100
): RevenueProjection {
  const streamRevenues: Record<string, number> = {};
  let totalRevenue = 0;

  streams.forEach(stream => {
    if (month >= stream.startMonth) {
      const monthsSinceStart = month - stream.startMonth + 1;
      let users = initialUsers * Math.pow(1 + stream.growthRate, monthsSinceStart - 1);
      
      if (stream.churnRate && stream.isRecurring) {
        users *= Math.pow(1 - stream.churnRate, monthsSinceStart - 1);
      }

      const revenue = users * stream.monthlyRevenue;
      streamRevenues[stream.id] = revenue;
      totalRevenue += revenue;
    } else {
      streamRevenues[stream.id] = 0;
    }
  });

  return {
    month,
    totalRevenue,
    streams: streamRevenues,
    cumulativeRevenue: 0 // Will be calculated in projection
  };
}

export function generateRevenueProjection(
  streams: RevenueStream[],
  months: number = 12,
  initialUsers: number = 100
): RevenueProjection[] {
  const projections: RevenueProjection[] = [];
  let cumulativeRevenue = 0;

  for (let month = 1; month <= months; month++) {
    const monthlyProjection = calculateMonthlyRevenue(streams, month, initialUsers);
    cumulativeRevenue += monthlyProjection.totalRevenue;
    
    projections.push({
      ...monthlyProjection,
      cumulativeRevenue
    });
  }

  return projections;
}

export function calculateARR(monthlyRevenue: number): number {
  return monthlyRevenue * 12;
}

export function calculateMRR(streams: RevenueStream[], users: number): number {
  return streams
    .filter(stream => stream.isRecurring)
    .reduce((total, stream) => total + (stream.monthlyRevenue * users), 0);
}

export function calculateLTV(
  monthlyRevenue: number,
  churnRate: number,
  grossMargin: number = 0.8
): number {
  if (churnRate === 0) return Infinity;
  return (monthlyRevenue * grossMargin) / churnRate;
}

export function calculateBreakEvenPoint(
  fixedCosts: number,
  variableCostPerUser: number,
  revenuePerUser: number
): number {
  const contributionMargin = revenuePerUser - variableCostPerUser;
  if (contributionMargin <= 0) return Infinity;
  return Math.ceil(fixedCosts / contributionMargin);
}

export function calculateChurnImpact(
  currentUsers: number,
  churnRate: number,
  revenuePerUser: number,
  months: number
): number {
  let users = currentUsers;
  let totalLostRevenue = 0;

  for (let month = 1; month <= months; month++) {
    const churnedUsers = users * churnRate;
    totalLostRevenue += churnedUsers * revenuePerUser;
    users -= churnedUsers;
  }

  return totalLostRevenue;
}

export function calculatePricingOptimization(
  currentPrice: number,
  currentUsers: number,
  priceElasticity: number
): { price: number; users: number; revenue: number }[] {
  const optimizations = [];
  
  for (let priceMultiplier = 0.5; priceMultiplier <= 2; priceMultiplier += 0.1) {
    const newPrice = currentPrice * priceMultiplier;
    const priceChange = (newPrice - currentPrice) / currentPrice;
    const userChange = priceChange * priceElasticity;
    const newUsers = Math.max(0, currentUsers * (1 + userChange));
    const revenue = newPrice * newUsers;
    
    optimizations.push({
      price: Math.round(newPrice * 100) / 100,
      users: Math.round(newUsers),
      revenue: Math.round(revenue * 100) / 100
    });
  }
  
  return optimizations;
}

export function calculateConversionFunnelRevenue(
  visitors: number,
  conversionRates: {
    visitorToTrial: number;
    trialToPaid: number;
  },
  avgRevenuePerUser: number
): {
  visitors: number;
  trials: number;
  paidUsers: number;
  revenue: number;
} {
  const trials = visitors * conversionRates.visitorToTrial;
  const paidUsers = trials * conversionRates.trialToPaid;
  const revenue = paidUsers * avgRevenuePerUser;
  
  return {
    visitors,
    trials: Math.round(trials),
    paidUsers: Math.round(paidUsers),
    revenue: Math.round(revenue * 100) / 100
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPercentage(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}