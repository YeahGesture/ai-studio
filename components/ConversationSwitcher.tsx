'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, History, Users, Clock, ChevronRight } from 'lucide-react';

type ChatMode = 'team' | 'ceo' | 'designer' | 'engineer';

interface Agent {
  id: string;
  name: string;
  role: string;
  icon: string;
  color: string;
}

interface HistoryProject {
  id: number;
  title: string;
  description: string;
  message_count: number;
  last_message: string;
  last_message_at: string;
  created_at: string;
}

interface ConversationSwitcherProps {
  isOpen: boolean;
  onClose: () => void;
  chatMode: ChatMode;
  onChatModeChange: (mode: ChatMode) => void;
  agents: Agent[];
  historyProjects: HistoryProject[];
  currentAgentProjects: HistoryProject[];
  view: 'conversations' | 'history';
  onViewChange: (view: 'conversations' | 'history') => void;
  onLoadProject: (projectId: number) => void;
  loading?: boolean;
}

export function ConversationSwitcher({
  isOpen,
  onClose,
  chatMode,
  onChatModeChange,
  agents,
  historyProjects,
  currentAgentProjects,
  view,
  onViewChange,
  onLoadProject,
  loading = false
}: ConversationSwitcherProps) {
  if (!isOpen) return null;

  const currentAgent = chatMode !== 'team' ? agents.find(a => a.id === chatMode) : null;
  const projects = chatMode === 'team' ? historyProjects : currentAgentProjects;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Bottom Sheet */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-h-[80vh] bg-surface rounded-t-3xl shadow-2xl border-t border-primary/20 flex flex-col overflow-hidden"
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-12 h-1 bg-primary/30 rounded-full" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-6 pb-4 border-b border-primary/20">
            <div className="flex items-center gap-4">
              <button
                onClick={() => onViewChange('conversations')}
                className={`text-lg font-bold font-mono transition-colors ${
                  view === 'conversations' ? 'text-green-400' : 'text-muted hover:text-secondary'
                }`}
              >
                Switch
              </button>
              <button
                onClick={() => onViewChange('history')}
                className={`text-lg font-bold font-mono transition-colors flex items-center gap-2 ${
                  view === 'history' ? 'text-green-400' : 'text-muted hover:text-secondary'
                }`}
              >
                History
                {projects.length > 0 && (
                  <span className="text-xs bg-green-400/20 text-green-400 px-2 py-0.5 rounded-full font-mono">
                    {projects.length}
                  </span>
                )}
              </button>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-surface-hover transition-colors"
            >
              <X className="w-5 h-5 text-muted" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {view === 'conversations' ? (
              <div className="divide-y divide-primary/10">
                {/* Team Meeting */}
                <motion.button
                  onClick={() => {
                    onChatModeChange('team');
                    onClose();
                  }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full px-6 py-4 flex items-center gap-4 transition-all ${
                    chatMode === 'team' 
                      ? 'bg-green-400/10 border-l-4 border-green-400' 
                      : 'hover:bg-surface-hover'
                  }`}
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 via-purple-400 to-green-400 rounded-xl flex items-center justify-center shadow-lg">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-mono font-bold text-primary">Team Meeting</h3>
                    <p className="text-sm text-secondary">All agents collaborate together</p>
                  </div>
                  {chatMode === 'team' && (
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
                  )}
                  <ChevronRight className="w-5 h-5 text-muted" />
                </motion.button>

                {/* Individual Agents */}
                {agents.map((agent) => (
                  <motion.button
                    key={agent.id}
                    onClick={() => {
                      onChatModeChange(agent.id as ChatMode);
                      onClose();
                    }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full px-6 py-4 flex items-center gap-4 transition-all ${
                      chatMode === agent.id
                        ? 'bg-green-400/10 border-l-4 border-green-400'
                        : 'hover:bg-surface-hover'
                    }`}
                  >
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center border-2 shadow-lg"
                      style={{ 
                        backgroundColor: `${agent.color}20`,
                        borderColor: `${agent.color}60`
                      }}
                    >
                      <span className="text-xl">{agent.icon}</span>
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-mono font-bold text-primary">{agent.name}</h3>
                      <p className="text-sm text-secondary">{agent.role}</p>
                    </div>
                    {chatMode === agent.id && (
                      <div 
                        className="w-3 h-3 rounded-full animate-pulse"
                        style={{ backgroundColor: agent.color }}
                      />
                    )}
                    <ChevronRight className="w-5 h-5 text-muted" />
                  </motion.button>
                ))}
              </div>
            ) : (
              <div>
                {/* Context Header for 1:1 mode */}
                {chatMode !== 'team' && currentAgent && (
                  <div className="px-6 py-4 bg-surface-hover border-b border-primary/10">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{currentAgent.icon}</span>
                      <div>
                        <h4 className="text-sm font-bold font-mono text-primary">
                          {currentAgent.name} Conversations
                        </h4>
                        <p className="text-xs text-secondary">
                          {projects.length} conversation{projects.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Project List */}
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="animate-spin w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full mx-auto mb-3" />
                      <p className="text-sm text-muted font-mono">Loading conversations...</p>
                    </div>
                  </div>
                ) : projects.length === 0 ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="text-center">
                      <MessageCircle className="w-12 h-12 text-muted mx-auto mb-3 opacity-50" />
                      <p className="text-sm text-secondary font-bold mb-1">No conversations yet</p>
                      <p className="text-xs text-muted">
                        Start chatting to build your history
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-primary/10">
                    {projects.map((project, index) => (
                      <motion.button
                        key={project.id}
                        onClick={() => onLoadProject(project.id)}
                        whileTap={{ scale: 0.98 }}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="w-full px-6 py-4 hover:bg-surface-hover transition-all text-left group"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-mono font-semibold text-primary group-hover:text-green-400 transition-colors line-clamp-2 flex-1">
                            {project.description.length > 60
                              ? `${project.description.substring(0, 60)}...`
                              : project.description
                            }
                          </h3>
                          <div className="flex items-center gap-2 ml-4">
                            <span className="text-xs text-muted font-mono bg-surface-hover px-2 py-1 rounded">
                              {project.message_count} msgs
                            </span>
                          </div>
                        </div>

                        {project.last_message && (
                          <p className="text-xs text-secondary line-clamp-2 mb-2">
                            {project.last_message.length > 100
                              ? `${project.last_message.substring(0, 100)}...`
                              : project.last_message
                            }
                          </p>
                        )}

                        <div className="flex items-center gap-2 text-xs text-muted">
                          <Clock className="w-3 h-3" />
                          <span className="font-mono">
                            {new Date(project.created_at).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}