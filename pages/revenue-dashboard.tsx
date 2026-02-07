import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Target, 
  Plus,
  Calendar,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';

interface RevenueStream {
  id: string;
  name: string;
  category: 'subscription' | 'one-time' | 'recurring' | 'commission';
  currentRevenue: number;
  projectedRevenue: number;
  growth: number;
  status: 'active' | 'planning' | 'paused';
  description: string;
  timeline: string;
}

interface Metric {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
}

const RevenueDashboard: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('monthly');
  const [revenueStreams, setRevenueStreams] = useState<RevenueStream[]>([
    {
      id: '1',
      name: 'Premium AI Assistant Subscriptions',
      category: 'subscription',
      currentRevenue: 12500,
      projectedRevenue: 25000,
      growth: 15.3,
      status: 'active',
      description: 'Monthly subscriptions for advanced AI features',
      timeline: 'Q1 2024'
    },
    {
      id: '2',
      name: 'API Usage Credits',
      category: 'recurring',
      currentRevenue: 8200,
      projectedRevenue: 15000,
      growth: 22.1,
      status: 'active',
      description: 'Pay-per-use API access for developers',
      timeline: 'Ongoing'
    },
    {
      id: '3',
      name: 'White-label Solutions',
      category: 'one-time',
      currentRevenue: 0,
      projectedRevenue: 50000,
      growth: 0,
      status: 'planning',
      description: 'Custom AI solutions for enterprise clients',
      timeline: 'Q2 2024'
    },
    {
      id: '4',
      name: 'AI Training Courses',
      category: 'one-time',
      currentRevenue: 3200,
      projectedRevenue: 12000,
      growth: 8.7,
      status: 'active',
      description: 'Educational content and certification programs',
      timeline: 'Q1 2024'
    },
    {
      id: '5',
      name: 'Marketplace Commission',
      category: 'commission',
      currentRevenue: 0,
      projectedRevenue: 8000,
      growth: 0,
      status: 'planning',
      description: 'Commission from AI model marketplace',
      timeline: 'Q3 2024'
    }
  ]);

  const metrics: Metric[] = [
    {
      label: 'Total Monthly Revenue',
      value: '$23,900',
      change: 18.2,
      trend: 'up',
      icon: <DollarSign className="h-4 w-4" />
    },
    {
      label: 'Projected Annual Revenue',
      value: '$1.32M',
      change: 45.6,
      trend: 'up',
      icon: <TrendingUp className="h-4 w-4" />
    },
    {
      label: 'Active Revenue Streams',
      value: '3',
      change: 2,
      trend: 'up',
      icon: <BarChart3 className="h-4 w-4" />
    },
    {
      label: 'Revenue Goal Progress',
      value: '67%',
      change: 12.3,
      trend: 'up',
      icon: <Target className="h-4 w-4" />
    }
  ];

  const totalCurrentRevenue = revenueStreams.reduce((sum, stream) => sum + stream.currentRevenue, 0);
  const totalProjectedRevenue = revenueStreams.reduce((sum, stream) => sum + stream.projectedRevenue, 0);
  const revenueGoal = 120000; // Monthly goal

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'planning': return 'bg-blue-500';
      case 'paused': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'subscription': return 'bg-purple-100 text-purple-800';
      case 'one-time': return 'bg-blue-100 text-blue-800';
      case 'recurring': return 'bg-green-100 text-green-800';
      case 'commission': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Revenue Dashboard</h1>
            <p className="text-gray-600 mt-1">Track and optimize your revenue streams</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              This Month
            </Button>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Revenue Stream
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.label}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{metric.value}</p>
                  </div>
                  <div className={`p-2 rounded-full ${
                    metric.trend === 'up' ? 'bg-green-100 text-green-600' : 
                    metric.trend === 'down' ? 'bg-red-100 text-red-600' : 
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {metric.icon}
                  </div>
                </div>
                <div className="flex items-center mt-4">
                  {metric.trend === 'up' ? (
                    <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span className={`text-sm font-medium ${
                    metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs last month</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Revenue Goal Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Monthly Revenue Goal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">Current: ${totalCurrentRevenue.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Goal: ${revenueGoal.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round((totalCurrentRevenue / revenueGoal) * 100)}%
                  </p>
                  <p className="text-sm text-gray-600">Complete</p>
                </div>
              </div>
              <Progress value={(totalCurrentRevenue / revenueGoal) * 100} className="h-3" />
              <div className="flex justify-between text-sm text-gray-600">
                <span>${(revenueGoal - totalCurrentRevenue).toLocaleString()} remaining</span>
                <span>Target: ${revenueGoal.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Streams */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="active">Active Streams</TabsTrigger>
            <TabsTrigger value="planning">In Planning</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6 mt-6">
            <div className="grid gap-6">
              {revenueStreams.map((stream) => (
                <Card key={stream.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{stream.name}</h3>
                          <Badge className={getCategoryColor(stream.category)}>
                            {stream.category}
                          </Badge>
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${getStatusColor(stream.status)}`} />
                            <span className="text-sm text-gray-600 capitalize">{stream.status}</span>
                          </div>
                        </div>
                        <p className="text-gray-600 mb-4">{stream.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <p className="text-sm text-gray-500">Current Revenue</p>
                            <p className="text-xl font-bold text-gray-900">
                              ${stream.currentRevenue.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Projected Revenue</p>
                            <p className="text-xl font-bold text-blue-600">
                              ${stream.projectedRevenue.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Growth Rate</p>
                            <p className="text-xl font-bold text-green-600">
                              {stream.growth > 0 ? '+' : ''}{stream.growth}%
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-sm text-gray-500 mb-1">Timeline</p>
                        <p className="text-sm font-medium text-gray-900">{stream.timeline}</p>
                        {stream.status === 'active' && (
                          <CheckCircle className="h-5 w-5 text-green-500 mt-2" />
                        )}
                        {stream.status === 'planning' && (
                          <Clock className="h-5 w-5 text-blue-500 mt-2" />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="active" className="mt-6">
            <div className="grid gap-6">
              {revenueStreams.filter(stream => stream.status === 'active').map((stream) => (
                <Card key={stream.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{stream.name}</h3>
                      <Badge className="bg-green-100 text-green-800">Active</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Monthly Revenue</p>
                        <p className="text-2xl font-bold text-gray-900">
                          ${stream.currentRevenue.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Growth Rate</p>
                        <p className="text-2xl font-bold text-green-600">+{stream.growth}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Projection</p>
                        <p className="text-2xl font-bold text-blue-600">
                          ${stream.projectedRevenue.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="planning" className="mt-6">
            <div className="grid gap-6">
              {revenueStreams.filter(stream => stream.status === 'planning').map((stream) => (
                <Card key={stream.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{stream.name}</h3>
                      <Badge className="bg-blue-100 text-blue-800">Planning</Badge>
                    </div>
                    <p className="text-gray-600 