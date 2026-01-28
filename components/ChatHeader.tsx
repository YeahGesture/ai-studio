'use client';

import { motion } from 'framer-motion';
import { Plus, Menu, Zap, BarChart3 } from 'lucide-react';
import Link from 'next/link';

interface Agent {
  id: string;
  name: string;
  role: string;
  icon: string;
  color: string;
}

type ChatMode = 'team' | 'ceo' | 'designer' | 'engineer';

interface ChatHeaderProps {
  chatMode: ChatMode;
  autonomousMode: boolean;
  onAutonomousModeToggle: () => void;
  onNewConversation: () => void;
  onOpenMenu: () => void;
  agents: Agent[];
  hasMessages: boolean;
}

export function ChatHeader({
  chatMode,
  autonomousMode,
  onAutonomousModeToggle,
  onNewConversation, 
  onOpenMenu,
  agents,
  hasMessages
}: ChatHeaderProps) {
  const getAgentInfo = (agentId: string) => {
    return agents.find(a => a.id === agentId);
  };

  const currentAgent = chatMode !== 'team' ? getAgentInfo(chatMode) : null;

  return (
    <div className="flex-shrink-0 bg-surface border-b border-primary/20 px-4 py-3 safe-area-top">
      <div className="flex items-center justify-between">
        {/* Left Side - Chat Info */}
        <div className="flex items-center gap-3">
          {chatMode === 'team' ? (
            <>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 via-purple-400 to-green-400 flex items-center justify-center">
                <span className="text-lg">👥</span>
              </div>
              <div>
                <h2 className="text-base font-bold font-mono text-primary">Team Meeting</h2>
                <p className="text-xs text-secondary">CEO × Designer × Engineer</p>
              </div>
            </>
          ) : currentAgent && (
            <>
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center border-2"
                style={{ 
                  backgroundColor: `${currentAgent.color}20`,
                  borderColor: `${currentAgent.color}60`
                }}
              >
                <span className="text-lg">{currentAgent.icon}</span>
              </div>
              <div>
                <h2 className="text-base font-bold font-mono text-primary">
                  {currentAgent.name}
                </h2>
                <p className="text-xs text-secondary">{currentAgent.role}</p>
              </div>
            </>
          )}
        </div>

        {/* Right Side - Actions */}
        <div className="flex items-center gap-2">
          {/* Autonomous Mode Toggle - Only for Team */}
          {chatMode === 'team' && (
            <motion.button
              onClick={onAutonomousModeToggle}
              whileTap={{ scale: 0.95 }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 ${
                autonomousMode
                  ? 'bg-amber-400 text-black border border-amber-400'
                  : 'bg-surface-hover text-amber-400 border border-amber-400/30 hover:border-amber-400/60'
              }`}
            >
              <Zap className="w-3 h-3" />
              {autonomousMode ? 'ON' : 'AUTO'}
            </motion.button>
          )}

          {/* Dashboard Link */}
          <Link href="/dashboard">
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 bg-green-400/10 border border-green-400/30 rounded-lg text-xs text-green-400 hover:bg-green-400/20 transition-colors font-mono flex items-center gap-2"
            >
              <BarChart3 className="w-3 h-3" />
              Dashboard
            </motion.button>
          </Link>

          {/* New Conversation Button */}
          {hasMessages && (
            <motion.button
              onClick={onNewConversation}
              whileTap={{ scale: 0.95 }}
              className="p-2 bg-surface-hover border border-primary/30 rounded-lg text-primary hover:bg-elevated transition-colors"
              title="Start new conversation"
            >
              <Plus className="w-4 h-4" />
            </motion.button>
          )}

          {/* Menu Button */}
          <motion.button
            onClick={onOpenMenu}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-lg hover:bg-surface-hover transition-colors"
          >
            <Menu className="w-5 h-5 text-green-400" />
          </motion.button>
        </div>
      </div>

      {/* Autonomous Mode Banner */}
      {autonomousMode && chatMode === 'team' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-3 p-3 bg-amber-400/10 border border-amber-400/30 rounded-lg"
        >
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <div>
              <h3 className="text-amber-400 font-bold text-xs font-mono">AUTONOMOUS MODE ACTIVE</h3>
              <p className="text-muted text-xs mt-0.5">
                Agents will write actual code, commit to git, and create pull requests.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}