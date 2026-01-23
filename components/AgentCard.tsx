'use client';

import { useState } from 'react';
import { Agent } from '@/lib/types';
import { AgentStatusIndicator } from './AgentStatusIndicator';

interface AgentCardProps {
  agent: Agent;
  response?: string;
  conversations?: Array<{
    id: number;
    message: string;
    created_at: string;
  }>;
}

export function AgentCard({ agent, response, conversations = [] }: AgentCardProps) {
  const [expanded, setExpanded] = useState(false);

  const roleColors: Record<string, string> = {
    'CEO': 'border-[#00D4FF]',
    'Chief Executive Officer': 'border-[#00D4FF]',
    'Lead Designer': 'border-[#FFB000]',
    'Head of Design': 'border-[#FFB000]',
    'Frontend Engineer': 'border-[#00FF41]',
    'Senior Frontend Developer': 'border-[#00FF41]',
  };

  const roleIcons: Record<string, string> = {
    'CEO': '🎯',
    'Chief Executive Officer': '🎯',
    'Lead Designer': '🎨',
    'Head of Design': '🎨',
    'Frontend Engineer': '💻',
    'Senior Frontend Developer': '💻',
  };

  const borderColor = roleColors[agent.role] || 'border-gray-600';
  const icon = roleIcons[agent.role] || '🤖';

  return (
    <div className={`agent-card rounded-lg p-6 border-l-4 ${borderColor} animate-slide-in`}>
      {/* Agent Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{icon}</div>
          <div>
            <h3 className="text-xl font-bold terminal-glow flex items-center gap-2">
              {agent.name}
              <AgentStatusIndicator status={agent.status} />
            </h3>
            <p className="text-sm text-[#B0B0B0]">{agent.role}</p>
          </div>
        </div>
        
        {conversations.length > 0 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-[#00FF41] hover:text-[#00FF41]/80 text-xs font-mono"
          >
            [{expanded ? 'COLLAPSE' : 'EXPAND'}]
          </button>
        )}
      </div>

      {/* Agent Response */}
      {response && (
        <div className="mb-4">
          <div className="bg-[#0A0A0A] rounded p-4 border border-[#2A2A2A]">
            <pre className="text-[#E0E0E0] whitespace-pre-wrap text-sm leading-relaxed font-sans">
              {response}
            </pre>
          </div>
        </div>
      )}

      {/* Timeline (Conversations) */}
      {expanded && conversations.length > 0 && (
        <div className="mt-4 space-y-2">
          <div className="text-xs font-mono text-[#00FF41] mb-2">
            [ ACTIVITY TIMELINE ]
          </div>
          {conversations.map((conv, idx) => (
            <div 
              key={conv.id}
              className="bg-[#0A0A0A] rounded p-3 border-l-2 border-[#2A2A2A] hover:border-[#00FF41] transition-colors"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-[#808080]">
                  {new Date(conv.created_at).toLocaleTimeString()}
                </span>
                <span className="text-xs text-[#00FF41]">●</span>
              </div>
              <p className="text-sm text-[#B0B0B0]">{conv.message.substring(0, 100)}...</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}