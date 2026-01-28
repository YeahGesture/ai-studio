'use client';

import { motion } from 'framer-motion';
import { Users, Activity, CheckCircle, AlertCircle } from 'lucide-react';

interface Agent {
  id: string;
  name: string;
  role: string;
  status: 'active' | 'thinking' | 'idle';
  icon: string;
  color: string;
}

interface TeamStatusProps {
  agents: Agent[];
  loading?: boolean;
  className?: string;
}

export function TeamStatus({ agents, loading = false, className = '' }: TeamStatusProps) {
  const activeAgents = agents.filter(agent => agent.status === 'active').length;
  const thinkingAgents = agents.filter(agent => agent.status === 'thinking').length;
  
  const getTeamStatus = () => {
    if (loading || thinkingAgents > 0) return 'thinking';
    if (activeAgents === agents.length) return 'active';
    return 'idle';
  };

  const teamStatus = getTeamStatus();

  const statusConfig = {
    active: {
      icon: CheckCircle,
      color: 'text-green-400',
      bg: 'bg-green-400/10',
      border: 'border-green-400/30',
      label: 'Team Ready'
    },
    thinking: {
      icon: Activity,
      color: 'text-amber-400',
      bg: 'bg-amber-400/10', 
      border: 'border-amber-400/30',
      label: 'Team Working'
    },
    idle: {
      icon: AlertCircle,
      color: 'text-gray-500',
      bg: 'bg-gray-500/10',
      border: 'border-gray-500/30',
      label: 'Team Idle'
    }
  };

  const config = statusConfig[teamStatus];
  const IconComponent = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`p-4 rounded-xl border ${config.bg} ${config.border} ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${config.bg}`}>
            <Users className={`w-5 h-5 ${config.color}`} />
          </div>
          <div>
            <h3 className="font-mono font-bold text-primary text-sm">Team Status</h3>
            <p className="text-xs text-muted">3-Agent AI Team</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <motion.div
            animate={teamStatus === 'thinking' ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <IconComponent className={`w-4 h-4 ${config.color}`} />
          </motion.div>
          <span className={`text-xs font-mono font-medium ${config.color}`}>
            {config.label}
          </span>
        </div>
      </div>

      {/* Agent Grid */}
      <div className="grid grid-cols-3 gap-3">
        {agents.map((agent, index) => {
          const agentStatusConfig = {
            active: 'bg-green-400/20 border-green-400/40',
            thinking: 'bg-amber-400/20 border-amber-400/40 animate-pulse',
            idle: 'bg-gray-500/20 border-gray-500/40'
          };

          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-3 rounded-lg border transition-all ${agentStatusConfig[agent.status]}`}
            >
              <div className="text-center">
                <div className="text-lg mb-1">{agent.icon}</div>
                <div className="text-xs font-mono font-semibold text-primary mb-1">
                  {agent.name}
                </div>
                <div className="text-xs text-muted capitalize">
                  {agent.status}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Team Stats */}
      <div className="mt-4 pt-3 border-t border-primary/20">
        <div className="flex justify-between text-xs">
          <span className="text-muted">Active: {activeAgents}/3</span>
          <span className="text-muted">Working: {thinkingAgents}</span>
          <span className={`font-mono font-medium ${config.color}`}>
            {Math.round((activeAgents / agents.length) * 100)}% Ready
          </span>
        </div>
      </div>
    </motion.div>
  );
}