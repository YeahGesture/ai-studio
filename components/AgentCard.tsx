'use client';

import { useState } from 'react';
import { Agent } from '@/lib/types';
import { AgentStatusIndicator } from './AgentStatusIndicator';
import { ChevronDown, ChevronUp, Clock, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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

  const agentConfig = {
    'CEO': {
      icon: '🎯',
      color: 'var(--terminal-blue)',
      bgColor: 'rgba(0, 212, 255, 0.1)',
      borderColor: 'rgba(0, 212, 255, 0.3)',
    },
    'Chief Executive Officer': {
      icon: '🎯',
      color: 'var(--terminal-blue)',
      bgColor: 'rgba(0, 212, 255, 0.1)',
      borderColor: 'rgba(0, 212, 255, 0.3)',
    },
    'Lead Designer': {
      icon: '🎨',
      color: 'var(--terminal-amber)',
      bgColor: 'rgba(255, 176, 0, 0.1)',
      borderColor: 'rgba(255, 176, 0, 0.3)',
    },
    'Head of Design': {
      icon: '🎨',
      color: 'var(--terminal-amber)',
      bgColor: 'rgba(255, 176, 0, 0.1)',
      borderColor: 'rgba(255, 176, 0, 0.3)',
    },
    'Frontend Engineer': {
      icon: '💻',
      color: 'var(--terminal-green)',
      bgColor: 'rgba(0, 255, 65, 0.1)',
      borderColor: 'rgba(0, 255, 65, 0.3)',
    },
    'Senior Frontend Developer': {
      icon: '💻',
      color: 'var(--terminal-green)',
      bgColor: 'rgba(0, 255, 65, 0.1)',
      borderColor: 'rgba(0, 255, 65, 0.3)',
    },
  };

  const config = agentConfig[agent.role as keyof typeof agentConfig] || {
    icon: '🤖',
    color: 'var(--terminal-green)',
    bgColor: 'rgba(0, 255, 65, 0.1)',
    borderColor: 'rgba(0, 255, 65, 0.3)',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card-surface hover:border-opacity-60 transition-all duration-300"
      style={{
        borderLeftColor: config.color,
        borderLeftWidth: '4px',
      }}
    >
      {/* Agent Header */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            {/* Agent Avatar */}
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl border-2"
              style={{ 
                backgroundColor: config.bgColor,
                borderColor: config.borderColor,
              }}
            >
              {config.icon}
            </div>
            
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold font-mono" style={{ color: config.color }}>
                  {agent.name}
                </h3>
                <AgentStatusIndicator status={agent.status} />
              </div>
              <p className="text-sm text-secondary mt-1">{agent.role}</p>
              {agent.expertise && (
                <p className="text-xs text-muted mt-1 font-mono">
                  {agent.expertise}
                </p>
              )}
            </div>
          </div>
          
          {/* Expand Button for Conversations */}
          {conversations.length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono bg-surface hover:bg-surface-hover border border-primary rounded transition-colors"
              style={{ color: config.color }}
            >
              <MessageCircle className="w-3 h-3" />
              {conversations.length}
              {expanded ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
          )}
        </div>

        {/* Agent Response */}
        {response && (
          <div className="mb-4">
            <div className="bg-primary/5 rounded-lg p-4 border" style={{ borderColor: config.borderColor }}>
              <div className="flex items-center gap-2 mb-2">
                <div 
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: config.color }}
                />
                <span className="text-xs font-mono font-semibold" style={{ color: config.color }}>
                  RESPONSE
                </span>
              </div>
              <pre className="text-primary whitespace-pre-wrap text-sm leading-relaxed font-sans">
                {response}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Conversation Timeline */}
      <AnimatePresence>
        {expanded && conversations.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-primary/20 bg-surface/50"
          >
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4" style={{ color: config.color }} />
                <span className="text-xs font-mono font-semibold" style={{ color: config.color }}>
                  ACTIVITY TIMELINE ({conversations.length})
                </span>
              </div>
              
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {conversations.slice(0, 10).map((conv, idx) => (
                  <motion.div
                    key={conv.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="group"
                  >
                    <div className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div 
                          className="w-2 h-2 rounded-full mt-2"
                          style={{ backgroundColor: config.color }}
                        />
                        {idx < conversations.length - 1 && (
                          <div className="w-px h-full bg-primary/20 mt-1" />
                        )}
                      </div>
                      
                      <div className="flex-1 pb-4">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-muted">
                            {new Date(conv.created_at).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        
                        <div className="bg-elevated/50 rounded-lg p-3 border border-primary/10 group-hover:border-primary/30 transition-colors">
                          <p className="text-sm text-secondary leading-relaxed">
                            {conv.message.length > 120 
                              ? `${conv.message.substring(0, 120)}...`
                              : conv.message
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
                
                {conversations.length > 10 && (
                  <div className="text-center py-2">
                    <span className="text-xs text-muted font-mono">
                      +{conversations.length - 10} more conversations
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}