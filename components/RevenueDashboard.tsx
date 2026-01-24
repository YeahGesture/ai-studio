import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Target, 
  Play, 
  Pause,
  Eye,
  Calendar,
  BarChart3,
  Zap
} from 'lucide-react';

interface RevenueStream {
  id: string;
  title: string;
  category: 'product' | 'service' | 'subscription' | 'partnership';
  monthlyRevenue: number;
  growth: number;
  status: 'active' | 'planned' | 'paused';
  priority: 'high' | 'medium' | 'low';
  description: string;
  nextMilestone: string;
  progress: number;
}

interface DashboardMetrics {
  totalRevenue: number;
  monthlyGrowth: number;
  activeStreams: number;
  pipelineValue: number;
}

const RevenueDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalRevenue: 0,
    monthlyGrowth: 0,
    activeStreams: 0,
    pipelineValue: 0
  });

  const [revenueStreams, setRevenueStreams] = useState<RevenueStream[]>([
    {
      id: '1',
      title: 'AI Studio Consulting',
      category: 'service',
      monthlyRevenue: 15000,
      growth: 23.5,
      status: 'active',
      priority: 'high',
      description: 'Custom AI implementation services for enterprises',
      nextMilestone: 'Close 3 enterprise deals',
      progress: 75
    },
    {
      id: '2',
      title: 'SaaS Platform License',
      category: 'subscription',
      monthlyRevenue: 8500,
      growth: 45.2,
      status: 'active',
      priority: 'high',
      description: 'Monthly subscriptions for our AI platform',
      nextMilestone: 'Reach 500 subscribers',
      progress: 60
    },
    {
      id: '3',
      title: 'AI Training Courses',
      category: 'product',
      monthlyRevenue: 4200,
      growth: 12.8,
      status: 'active',
      priority: 'medium',
      description: 'Online courses and certification programs',
      nextMilestone: 'Launch advanced series',
      progress: 40
    },
    {
      id: '4',
      title: 'White-label Solutions',
      category: 'partnership',
      monthlyRevenue: 0,
      growth: 0,
      status: 'planned',
      priority: 'high',
      description: 'Partner integrations and white-label offerings',
      nextMilestone: 'Sign first partner',
      progress: 25
    },
    {
      id: '5',
      title: 'API Marketplace',
      category: 'product',
      monthlyRevenue: 0,
      growth: 0,
      status: 'planned',
      priority: 'medium',
      description: 'Pay-per-use API services',
      nextMilestone: 'Launch MVP',
      progress: 15
    },
    {
      id: '6',
      title: 'Enterprise Support',
      category: 'service',
      monthlyRevenue: 3200,
      growth: 8.1,
      status: 'active',
      priority: 'low',
      description: 'Premium support packages',
      nextMilestone: 'Expand support team',
      progress: 80
    }
  ]);

  useEffect(() => {
    // Calculate metrics from revenue streams
    const totalRevenue = revenueStreams.reduce((sum, stream) => sum + stream.monthlyRevenue, 0);
    const activeStreams = revenueStreams.filter(stream => stream.status === 'active').length;
    const pipelineValue = revenueStreams
      .filter(stream => stream.status === 'planned')
      .reduce((sum, stream) => sum + (stream.monthlyRevenue || 25000), 0);
    
    const activeStreamsWithRevenue = revenueStreams.filter(stream => 
      stream.status === 'active' && stream.monthlyRevenue > 0
    );
    const avgGrowth = activeStreamsWithRevenue.length > 0 
      ? activeStreamsWithRevenue.reduce((sum, stream) => sum + stream.growth, 0) / activeStreamsWithRevenue.length
      : 0;

    setMetrics({
      totalRevenue,
      monthlyGrowth: avgGrowth,
      activeStreams,
      pipelineValue
    });
  }, [revenueStreams]);

  const getCategoryColor = (category: string) => {
    const colors = {
      product: 'bg-blue-500',
      service: 'bg-green-500',
      subscription: 'bg-purple-500',
      partnership: 'bg-orange-500'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-500';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800'
    };
    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Play className="h-4 w-4 text-green-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      case 'planned':
        return <Calendar className="h-4 w-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Revenue Dashboard</h1>
          <p className="text-gray-600 mt-2">Track and optimize your revenue streams</p>
        </div>
        <Button className="flex items-center gap-2">
          <Zap className="h-4 w-4" />
          Add Stream
        </Button>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">
              +{metrics.monthlyGrowth.toFixed(1)}% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.monthlyGrowth.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Average across active streams
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Streams</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeStreams}</div>
            <p className="text-xs text-muted-foreground">
              Out of {revenueStreams.length} total streams
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.pipelineValue)}</div>
            <p className="text-xs text-muted-foreground">
              Potential monthly revenue
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Streams Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Revenue Streams</h2>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <BarChart3 className="h-4 w-4" />
            <span>{revenueStreams.length} streams</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {revenueStreams.map((stream) => (
            <Card key={stream.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${getCategoryColor(stream.category)}`} />
                    <CardTitle className="text-lg">{stream.title}</CardTitle>
                  </div>
                  {getStatusIcon(stream.status)}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className={getPriorityColor(stream.priority)}>
                    {stream.priority}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {stream.category}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-600">{stream.description}</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Monthly Revenue</p>
                    <p className="text-lg font-semibold">
                      {stream.monthlyRevenue > 0 ? formatCurrency(stream.monthlyRevenue) : 'TBD'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Growth</p>
                    <p className="text-lg font-semibold text-green-600">
                      {stream.growth > 0 ? `+${stream.growth}%` : 'N/A'}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-500">Next Milestone</span>
                    <span>{stream.progress}%</span>
                  </div>
                  <p className="text-sm font-medium mb-2">{stream.nextMilestone}</p>
                  <Progress value={stream.progress} className="h-2" />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button variant="outline" size="sm" className="flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    Details
                  </Button>
                  <Button 
                    variant={stream.status === 'active' ? 'secondary' : 'default'}
                    size="sm"
                  >
                    {stream.status === 'active' ? 'Optimize' : 'Launch'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RevenueDashboard;