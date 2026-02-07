export interface RevenueStream {
  id: string;
  name: string;
  category: 'subscription' | 'transaction' | 'advertising' | 'marketplace' | 'enterprise' | 'data';
  monthlyRevenue: number;
  growth: number;
  users: number;
  description: string;
  status: 'active' | 'planned' | 'testing';
}

export interface RevenueCategory {
  id: string;
  name: string;
  totalRevenue: number;
  streams: RevenueStream[];
  color: string;
}

export const mockRevenueStreams: RevenueStream[] = [
  // Subscription Revenue
  {
    id: 'sub-001',
    name: 'AI Studio Pro',
    category: 'subscription',
    monthlyRevenue: 89000,
    growth: 12.5,
    users: 1780,
    description: 'Premium AI development platform with advanced features',
    status: 'active'
  },
  {
    id: 'sub-002',
    name: 'Team Collaboration',
    category: 'subscription',
    monthlyRevenue: 45000,
    growth: 18.3,
    users: 890,
    description: 'Multi-user workspace and team management tools',
    status: 'active'
  },
  {
    id: 'sub-003',
    name: 'Enterprise Suite',
    category: 'subscription',
    monthlyRevenue: 156000,
    growth: 8.7,
    users: 234,
    description: 'Custom AI solutions for large organizations',
    status: 'active'
  },

  // Transaction Revenue
  {
    id: 'txn-001',
    name: 'API Credits',
    category: 'transaction',
    monthlyRevenue: 67000,
    growth: 23.1,
    users: 3420,
    description: 'Pay-per-use AI model inference credits',
    status: 'active'
  },
  {
    id: 'txn-002',
    name: 'Custom Model Training',
    category: 'transaction',
    monthlyRevenue: 89500,
    growth: 15.6,
    users: 145,
    description: 'One-time model training and fine-tuning services',
    status: 'active'
  },
  {
    id: 'txn-003',
    name: 'Data Processing',
    category: 'transaction',
    monthlyRevenue: 34200,
    growth: 28.9,
    users: 567,
    description: 'Large-scale data analysis and preprocessing',
    status: 'testing'
  },

  // Marketplace Revenue
  {
    id: 'mkt-001',
    name: 'Model Marketplace Commission',
    category: 'marketplace',
    monthlyRevenue: 23400,
    growth: 35.2,
    users: 890,
    description: 'Commission from AI model sales on our marketplace',
    status: 'active'
  },
  {
    id: 'mkt-002',
    name: 'Template Store',
    category: 'marketplace',
    monthlyRevenue: 12800,
    growth: 22.4,
    users: 1200,
    description: 'Pre-built AI workflow templates and solutions',
    status: 'active'
  },
  {
    id: 'mkt-003',
    name: 'Plugin Ecosystem',
    category: 'marketplace',
    monthlyRevenue: 8900,
    growth: 41.7,
    users: 670,
    description: 'Third-party integrations and extensions',
    status: 'testing'
  },

  // Advertising Revenue
  {
    id: 'ads-001',
    name: 'Sponsored Content',
    category: 'advertising',
    monthlyRevenue: 15600,
    growth: 19.8,
    users: 12000,
    description: 'Promoted AI tools and services in platform',
    status: 'active'
  },
  {
    id: 'ads-002',
    name: 'Partner Recommendations',
    category: 'advertising',
    monthlyRevenue: 8900,
    growth: 12.3,
    users: 5600,
    description: 'Recommended tools and integrations',
    status: 'planned'
  },

  // Enterprise Revenue
  {
    id: 'ent-001',
    name: 'White-Label Solutions',
    category: 'enterprise',
    monthlyRevenue: 234000,
    growth: 6.8,
    users: 45,
    description: 'Custom-branded AI platforms for enterprise clients',
    status: 'active'
  },
  {
    id: 'ent-002',
    name: 'Consulting Services',
    category: 'enterprise',
    monthlyRevenue: 167000,
    growth: 14.2,
    users: 78,
    description: 'AI strategy and implementation consulting',
    status: 'active'
  },
  {
    id: 'ent-003',
    name: 'Managed AI Infrastructure',
    category: 'enterprise',
    monthlyRevenue: 98000,
    growth: 25.4,
    users: 23,
    description: 'Fully managed AI deployment and scaling',
    status: 'testing'
  },

  // Data Revenue
  {
    id: 'data-001',
    name: 'Analytics Insights',
    category: 'data',
    monthlyRevenue: 45600,
    growth: 31.2,
    users: 890,
    description: 'Anonymized usage patterns and industry insights',
    status: 'active'
  },
  {
    id: 'data-002',
    name: 'Benchmarking Reports',
    category: 'data',
    monthlyRevenue: 23400,
    growth: 17.8,
    users: 456,
    description: 'AI model performance and industry benchmarks',
    status: 'planned'
  }
];

export const mockRevenueCategories: RevenueCategory[] = [
  {
    id: 'subscription',
    name: 'Subscription',
    totalRevenue: 290000,
    streams: mockRevenueStreams.filter(stream => stream.category === 'subscription'),
    color: '#3B82F6'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    totalRevenue: 499000,
    streams: mockRevenueStreams.filter(stream => stream.category === 'enterprise'),
    color: '#8B5CF6'
  },
  {
    id: 'transaction',
    name: 'Transaction',
    totalRevenue: 190700,
    streams: mockRevenueStreams.filter(stream => stream.category === 'transaction'),
    color: '#10B981'
  },
  {
    id: 'data',
    name: 'Data',
    totalRevenue: 69000,
    streams: mockRevenueStreams.filter(stream => stream.category === 'data'),
    color: '#F59E0B'
  },
  {
    id: 'marketplace',
    name: 'Marketplace',
    totalRevenue: 45100,
    streams: mockRevenueStreams.filter(stream => stream.category === 'marketplace'),
    color: '#EF4444'
  },
  {
    id: 'advertising',
    name: 'Advertising',
    totalRevenue: 24500,
    streams: mockRevenueStreams.filter(stream => stream.category === 'advertising'),
    color: '#06B6D4'
  }
];

export const getTotalRevenue = (): number => {
  return mockRevenueCategories.reduce((total, category) => total + category.totalRevenue, 0);
};

export const getRevenueByCategory = (categoryId: string): RevenueCategory | undefined => {
  return mockRevenueCategories.find(category => category.id === categoryId);
};

export const getActiveStreams = (): RevenueStream[] => {
  return mockRevenueStreams.filter(stream => stream.status === 'active');
};

export const getPlannedStreams = (): RevenueStream[] => {
  return mockRevenueStreams.filter(stream => stream.status === 'planned');
};

export const getTestingStreams = (): RevenueStream[] => {
  return mockRevenueStreams.filter(stream => stream.status === 'testing');
};