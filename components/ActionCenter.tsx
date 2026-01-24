import React, { useState } from 'react';

interface Task {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  status: 'todo' | 'in-progress' | 'completed';
  dueDate: string;
  assignee?: string;
  category: 'product' | 'marketing' | 'sales' | 'partnerships' | 'optimization';
}

interface Initiative {
  id: string;
  name: string;
  description: string;
  revenueTarget: number;
  progress: number;
  tasks: Task[];
  color: string;
}

const ActionCenter: React.FC = () => {
  const [selectedInitiative, setSelectedInitiative] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const initiatives: Initiative[] = [
    {
      id: 'subscription',
      name: 'Premium Subscription Model',
      description: 'Launch tiered subscription plans for advanced features',
      revenueTarget: 500000,
      progress: 65,
      color: 'bg-blue-500',
      tasks: [
        {
          id: 'sub-1',
          title: 'Define subscription tiers and pricing',
          priority: 'high',
          status: 'completed',
          dueDate: '2024-01-15',
          assignee: 'Product Team',
          category: 'product'
        },
        {
          id: 'sub-2',
          title: 'Implement payment gateway integration',
          priority: 'high',
          status: 'in-progress',
          dueDate: '2024-01-30',
          assignee: 'Dev Team',
          category: 'product'
        },
        {
          id: 'sub-3',
          title: 'Create subscription onboarding flow',
          priority: 'medium',
          status: 'todo',
          dueDate: '2024-02-10',
          assignee: 'UX Team',
          category: 'product'
        },
        {
          id: 'sub-4',
          title: 'Launch beta program with select users',
          priority: 'high',
          status: 'todo',
          dueDate: '2024-02-15',
          assignee: 'Marketing',
          category: 'marketing'
        }
      ]
    },
    {
      id: 'marketplace',
      name: 'Digital Marketplace',
      description: 'Create platform for third-party integrations and add-ons',
      revenueTarget: 300000,
      progress: 30,
      color: 'bg-green-500',
      tasks: [
        {
          id: 'mp-1',
          title: 'Research competitor marketplace models',
          priority: 'medium',
          status: 'completed',
          dueDate: '2024-01-10',
          assignee: 'Strategy Team',
          category: 'product'
        },
        {
          id: 'mp-2',
          title: 'Design marketplace architecture',
          priority: 'high',
          status: 'in-progress',
          dueDate: '2024-02-01',
          assignee: 'Tech Lead',
          category: 'product'
        },
        {
          id: 'mp-3',
          title: 'Recruit initial partner developers',
          priority: 'high',
          status: 'todo',
          dueDate: '2024-02-20',
          assignee: 'BD Team',
          category: 'partnerships'
        }
      ]
    },
    {
      id: 'enterprise',
      name: 'Enterprise Sales',
      description: 'Target large organizations with custom solutions',
      revenueTarget: 750000,
      progress: 45,
      color: 'bg-purple-500',
      tasks: [
        {
          id: 'ent-1',
          title: 'Develop enterprise feature set',
          priority: 'high',
          status: 'in-progress',
          dueDate: '2024-01-25',
          assignee: 'Product Team',
          category: 'product'
        },
        {
          id: 'ent-2',
          title: 'Create sales collateral and demos',
          priority: 'medium',
          status: 'todo',
          dueDate: '2024-02-05',
          assignee: 'Sales Team',
          category: 'sales'
        },
        {
          id: 'ent-3',
          title: 'Hire enterprise sales specialist',
          priority: 'high',
          status: 'todo',
          dueDate: '2024-01-31',
          assignee: 'HR',
          category: 'sales'
        }
      ]
    }
  ];

  const getAllTasks = () => {
    return initiatives.flatMap(init => init.tasks);
  };

  const getFilteredTasks = () => {
    let tasks = selectedInitiative === 'all' 
      ? getAllTasks() 
      : initiatives.find(init => init.id === selectedInitiative)?.tasks || [];

    if (filterStatus !== 'all') {
      tasks = tasks.filter(task => task.status === filterStatus);
    }

    return tasks.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'todo': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'product': return '🔧';
      case 'marketing': return '📢';
      case 'sales': return '💼';
      case 'partnerships': return '🤝';
      case 'optimization': return '⚡';
      default: return '📋';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const totalRevenue = initiatives.reduce((sum, init) => sum + init.revenueTarget, 0);
  const completedTasks = getAllTasks().filter(task => task.status === 'completed').length;
  const totalTasks = getAllTasks().length;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Action Center</h2>
          <div className="text-sm text-gray-600">
            {completedTasks}/{totalTasks} tasks completed
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-sm text-blue-600 font-medium">Total Revenue Target</div>
            <div className="text-2xl font-bold text-blue-900">
              ${(totalRevenue / 1000000).toFixed(1)}M
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-sm text-green-600 font-medium">Active Initiatives</div>
            <div className="text-2xl font-bold text-green-900">{initiatives.length}</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-sm text-purple-600 font-medium">High Priority Tasks</div>
            <div className="text-2xl font-bold text-purple-900">
              {getAllTasks().filter(task => task.priority === 'high' && task.status !== 'completed').length}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <select
            value={selectedInitiative}
            onChange={(e) => setSelectedInitiative(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Initiatives</option>
            {initiatives.map(init => (
              <option key={init.id} value={init.id}>{init.name}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="p-6">
        {selectedInitiative === 'all' && (
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Initiative Progress</h3>
            <div className="space-y-3">
              {initiatives.map(init => (
                <div key={init.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${init.color}`}></div>
                    <div>
                      <div className="font-medium text-gray-900">{init.name}</div>
                      <div className="text-sm text-gray-600">${(init.revenueTarget / 1000).toFixed(0)}K target</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className={`${init.color} h-2 rounded-full transition-all duration-300`}
                        style={{ width: `${init.progress}%` }}
                      ></div>
                    </div>
                    <div className="text-sm font-medium text-gray-700 w-12 text-right">
                      {init.progress}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {getFilteredTasks().map(task => {
            const initiative = initiatives.find(init => init.tasks.includes(task));
            return (
              <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-lg">{getCategoryIcon(task.category)}</span>
                      <h4 className="font-medium text-gray-900">{task.title}</h4>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      {initiative && (
                        <div className="flex items-center space-x-1">
                          <div className={`w-2 h-2 rounded-full ${initiative.color}`}></div>
                          <span>{initiative.name}</span>
                        </div>
                      )}
                      {task.assignee && (
                        <div>👤 {task.assignee}</div>
                      )}
                      <div>📅 {formatDate(task.dueDate)}</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status.replace('-', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {getFilteredTasks().length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No tasks found matching your filters.
          </div>
        )}
      </div>
    </div>
  );
};

export default ActionCenter;