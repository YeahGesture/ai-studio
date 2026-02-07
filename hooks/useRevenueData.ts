```typescript
import { useState, useEffect } from 'react';

export interface RevenueStream {
  id: string;
  name: string;
  category: 'subscription' | 'one-time' | 'usage-based' | 'commission' | 'advertising';
  monthlyRevenue: number;
  projectedGrowth: number;
  status: 'active' | 'planning' | 'paused' | 'discontinued';
  description: string;
  launchDate: string;
  metrics: {
    customers: number;
    conversionRate: number;
    churnRate: number;
    averageOrderValue: number;
  };
}

export interface RevenueData {
  streams: RevenueStream[];
  totalMonthlyRevenue: number;
  projectedAnnualRevenue: number;
  growthRate: number;
  topPerformingStream: RevenueStream | null;
}

export interface UseRevenueDataReturn {
  data: RevenueData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  addRevenueStream: (stream: Omit<RevenueStream, 'id'>) => Promise<void>;
  updateRevenueStream: (id: string, updates: Partial<RevenueStream>) => Promise<void>;
  deleteRevenueStream: (id: string) => Promise<void>;
}

export const useRevenueData = (): UseRevenueDataReturn => {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock data for demonstration - replace with actual API calls
  const mockRevenueStreams: RevenueStream[] = [
    {
      id: '1',
      name: 'AI Studio Pro Subscriptions',
      category: 'subscription',
      monthlyRevenue: 45000,
      projectedGrowth: 15,
      status: 'active',
      description: 'Premium subscription tier with advanced AI features',
      launchDate: '2024-01-15',
      metrics: {
        customers: 450,
        conversionRate: 12.5,
        churnRate: 3.2,
        averageOrderValue: 100
      }
    },
    {
      id: '2',
      name: 'API Usage Credits',
      category: 'usage-based',
      monthlyRevenue: 28000,
      projectedGrowth: 25,
      status: 'active',
      description: 'Pay-per-use API credits for developers',
      launchDate: '2023-11-01',
      metrics: {
        customers: 850,
        conversionRate: 8.7,
        churnRate: 1.8,
        averageOrderValue: 32.94
      }
    },
    {
      id: '3',
      name: 'Enterprise Solutions',
      category: 'one-time',
      monthlyRevenue: 75000,
      projectedGrowth: 30,
      status: 'active',
      description: 'Custom AI solutions for large organizations',
      launchDate: '2024-02-01',
      metrics: {
        customers: 25,
        conversionRate: 45.0,
        churnRate: 0.5,
        averageOrderValue: 3000
      }
    },
    {
      id: '4',
      name: 'Marketplace Commission',
      category: 'commission',
      monthlyRevenue: 12000,
      projectedGrowth: 40,
      status: 'planning',
      description: 'Commission from third-party AI tool sales',
      launchDate: '2024-06-01',
      metrics: {
        customers: 200,
        conversionRate: 22.0,
        churnRate: 2.1,
        averageOrderValue: 60
      }
    },
    {
      id: '5',
      name: 'Training & Certification',
      category: 'one-time',
      monthlyRevenue: 18000,
      projectedGrowth: 20,
      status: 'active',
      description: 'AI development courses and certifications',
      launchDate: '2023-12-01',
      metrics: {
        customers: 120,
        conversionRate: 28.5,
        churnRate: 0,
        averageOrderValue: 150
      }
    }
  ];

  const calculateRevenueData = (streams: RevenueStream[]): RevenueData => {
    const activeStreams = streams.filter(stream => stream.status === 'active');
    const totalMonthlyRevenue = activeStreams.reduce((sum, stream) => sum + stream.monthlyRevenue, 0);
    const projectedAnnualRevenue = totalMonthlyRevenue * 12;
    
    const averageGrowthRate = activeStreams.length > 0 
      ? activeStreams.reduce((sum, stream) => sum + stream.projectedGrowth, 0) / activeStreams.length
      : 0;
    
    const topPerformingStream = activeStreams.length > 0
      ? activeStreams.reduce((top, current) => 
          current.monthlyRevenue > top.monthlyRevenue ? current : top
        )
      : null;

    return {
      streams,
      totalMonthlyRevenue,
      projectedAnnualRevenue,
      growthRate: averageGrowthRate,
      topPerformingStream
    };
  };

  const fetchRevenueData = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // In a real app, this would be an API call:
      // const response = await fetch('/api/revenue-streams');
      // const streams = await response.json();
      
      const calculatedData = calculateRevenueData(mockRevenueStreams);
      setData(calculatedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch revenue data');
    } finally {
      setLoading(false);
    }
  };

  const addRevenueStream = async (newStream: Omit<RevenueStream, 'id'>): Promise<void> => {
    try {
      setLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const streamWithId: RevenueStream = {
        ...newStream,
        id: Date.now().toString()
      };
      
      const updatedStreams = [...(data?.streams || []), streamWithId];
      const calculatedData = calculateRevenueData(updatedStreams);
      setData(calculatedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add revenue stream');
    } finally {
      setLoading(false);
    }
  };

  const updateRevenueStream = async (id: string, updates: Partial<RevenueStream>): Promise<void> => {
    try {
      setLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const updatedStreams = (data?.streams || []).map(stream =>
        stream.id === id ? { ...stream, ...updates } : stream
      );
      
      const calculatedData = calculateRevenueData(updatedStreams);
      setData(calculatedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update revenue stream');
    } finally {
      setLoading(false);
    }
  };

  const deleteRevenueStream = async (id: string): Promise<void> => {
    try {
      setLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const updatedStreams = (data?.streams || []).filter(stream => stream.id !== id);
      const calculatedData = calculateRevenueData(updatedStreams);
      setData(calculatedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete revenue stream');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRevenueData();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchRevenueData,
    addRevenueStream,
    updateRevenueStream,
    deleteRevenueStream
  };
};
```