'use client';

import { motion } from 'framer-motion';
import { Zap, Circle, Pause } from 'lucide-react';

interface AgentStatusIndicatorProps {
  status: 'active' | 'thinking' | 'idle';
  size?: 'sm' | 'md' | 'lg';
}

export function AgentStatusIndicator({ status, size = 'sm' }: AgentStatusIndicatorProps) {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4', 
    lg: 'w-5 h-5'
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  const statusConfig = {
    active: {
      icon: Circle,
      color: 'text-green-400',
      bg: 'bg-green-400/20',
      label: 'Active',
      animation: 'animate-pulse-soft'
    },
    thinking: {
      icon: Zap,
      color: 'text-amber-400', 
      bg: 'bg-amber-400/20',
      label: 'Thinking',
      animation: 'animate-pulse'
    },
    idle: {
      icon: Pause,
      color: 'text-gray-500',
      bg: 'bg-gray-500/20', 
      label: 'Idle',
      animation: ''
    }
  };

  const config = statusConfig[status];
  const IconComponent = config.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full ${config.bg}`}>
      <motion.div
        animate={status === 'thinking' ? { rotate: 360 } : {}}
        transition={{ 
          duration: 1, 
          repeat: status === 'thinking' ? Infinity : 0,
          ease: 'linear'
        }}
      >
        <IconComponent className={`${sizeClasses[size]} ${config.color} ${config.animation}`} />
      </motion.div>
      <span className={`font-mono font-medium ${config.color} ${textSizeClasses[size]}`}>
        {config.label}
      </span>
    </div>
  );
}