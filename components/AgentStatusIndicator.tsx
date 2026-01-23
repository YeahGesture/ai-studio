'use client';

import { Agent } from '@/lib/types';

interface AgentStatusIndicatorProps {
  status: Agent['status'];
  className?: string;
}

export function AgentStatusIndicator({ status = 'idle', className = '' }: AgentStatusIndicatorProps) {
  const statusColors = {
    active: 'bg-[#00FF41] shadow-[0_0_8px_#00FF41]',
    thinking: 'bg-[#FFB000]',
    idle: 'bg-gray-500',
    offline: 'bg-gray-700'
  };

  const statusAnimations = {
    active: 'animate-pulse-soft',
    thinking: 'animate-blink',
    idle: '',
    offline: ''
  };

  return (
    <div className={`relative ${className}`}>
      <div 
        className={`w-3 h-3 rounded-full ${statusColors[status]} ${statusAnimations[status]}`}
      />
      {status === 'active' && (
        <div className="absolute inset-0 w-3 h-3 bg-[#00FF41] rounded-full animate-ping opacity-75" />
      )}
    </div>
  );
}