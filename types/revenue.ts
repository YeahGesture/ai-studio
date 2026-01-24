interface BaseRevenue {
  id: string;
  amount: number;
  currency: 'USD' | 'EUR' | 'GBP';
  date: Date;
  status: 'pending' | 'confirmed' | 'failed' | 'cancelled';
  description?: string;
  metadata?: Record<string, any>;
}

interface SubscriptionRevenue extends BaseRevenue {
  type: 'subscription';
  planId: string;
  userId: string;
  billingCycle: 'monthly' | 'yearly' | 'quarterly';
  isRecurring: true;
  nextBillingDate: Date;
  trialEndsAt?: Date;
}

interface OneTimeRevenue extends BaseRevenue {
  type: 'one_time';
  productId?: string;
  userId?: string;
  isRecurring: false;
}

interface UsageBasedRevenue extends BaseRevenue {
  type: 'usage';
  userId: string;
  unitPrice: number;
  unitsConsumed: number;
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
  isRecurring: false;
}

interface CommissionRevenue extends BaseRevenue {
  type: 'commission';
  referrerId: string;
  sourceTransactionId: string;
  commissionRate: number;
  isRecurring: false;
}

type RevenueStream = SubscriptionRevenue | OneTimeRevenue | UsageBasedRevenue | CommissionRevenue;

interface RevenueMetrics {
  totalRevenue: number;
  recurringRevenue: number;
  oneTimeRevenue: number;
  monthlyRecurringRevenue: number;
  annualRecurringRevenue: number;
  averageRevenuePerUser: number;
  customerLifetimeValue: number;
  churnRate: number;
  growthRate: number;
  period: {
    start: Date;
    end: Date;
  };
}

interface RevenueBySource {
  subscriptions: number;
  oneTimePurchases: number;
  usageBased: number;
  commissions: number;
  total: number;
}

interface RevenueProjection {
  month: number;
  year: number;
  projected: number;
  actual?: number;
  confidence: 'low' | 'medium' | 'high';
  factors: string[];
}

interface RevenueForecast {
  projections: RevenueProjection[];
  totalProjected: number;
  methodology: string;
  lastUpdated: Date;
}

interface RevenueGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: Date;
  category: 'monthly' | 'quarterly' | 'yearly' | 'milestone';
  progress: number;
  isAchieved: boolean;
}

interface RevenueAnalytics {
  metrics: RevenueMetrics;
  bySource: RevenueBySource;
  forecast: RevenueForecast;
  goals: RevenueGoal[];
  trends: {
    revenue: Array<{ date: Date; amount: number }>;
    subscribers: Array<{ date: Date; count: number }>;
    churn: Array<{ date: Date; rate: number }>;
  };
}

export type {
  BaseRevenue,
  SubscriptionRevenue,
  OneTimeRevenue,
  UsageBasedRevenue,
  CommissionRevenue,
  RevenueStream,
  RevenueMetrics,
  RevenueBySource,
  RevenueProjection,
  RevenueForecast,
  RevenueGoal,
  RevenueAnalytics
};