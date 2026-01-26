'use client';

import { useState } from 'react';
import { MessageContent } from '@/components/MessageContent';
import { motion, AnimatePresence } from 'framer-motion';

interface AgentResponse {
  ceo: string;
  designer: string;
  engineer: string;
}

interface Message {
  id: number;
  sender: 'user' | 'ceo' | 'designer' | 'engineer';
  content: string;
  timestamp: Date;
}

type ChatMode = 'team' | 'ceo' | 'designer' | 'engineer';

interface HistoryProject {
  id: number;
  title: string;
  description: string;
  message_count: number;
  last_message: string;
  last_message_at: string;
  created_at: string;
}

export default function Home() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatMode, setChatMode] = useState<ChatMode>('team');
  const [projectId, setProjectId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [historyProjects, setHistoryProjects] = useState<HistoryProject[]>([]);
  const [sheetView, setSheetView] = useState<'conversations' | 'history'>('conversations');

  // Mock agents data with status
  const agents = [
    {
      id: 'ceo' as const,
      name: 'CEO',
      role: 'Chief Executive Officer',
      expertise: 'Strategic vision and decision-making',
      backstory: 'Seasoned executive with 15+ years leading product companies',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '🎯',
      color: '#0066FF'
    },
    {
      id: 'designer' as const,
      name: 'Lead Designer',
      role: 'Head of Design',
      expertise: 'UI/UX design and visual identity',
      backstory: 'Award-winning designer with agency and startup background',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '🎨',
      color: '#FF6B00'
    },
    {
      id: 'engineer' as const,
      name: 'Frontend Engineer',
      role: 'Senior Frontend Developer',
      expertise: 'React, Next.js, TypeScript, Tailwind CSS',
      backstory: 'Full-stack specialist who loves the frontend',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '💻',
      color: '#00CC66'
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now(),
      sender: 'user',
      content: message,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/run-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectBrief: message }),
      });

      const data = await res.json();

      if (data.success) {
        const responses = data.responses;
        setProjectId(data.projectId);

        // Add agent responses based on chat mode
        if (chatMode === 'team') {
          // In team mode, batch all responses together
          const newMessages: Message[] = [];
          const baseTimestamp = Date.now();

          if (responses.ceo) {
            newMessages.push({
              id: baseTimestamp + 1,
              sender: 'ceo',
              content: responses.ceo,
              timestamp: new Date()
            });
          }
          if (responses.designer) {
            newMessages.push({
              id: baseTimestamp + 2,
              sender: 'designer',
              content: responses.designer,
              timestamp: new Date()
            });
          }
          if (responses.engineer) {
            newMessages.push({
              id: baseTimestamp + 3,
              sender: 'engineer',
              content: responses.engineer,
              timestamp: new Date()
            });
          }

          // Add all messages at once
          if (newMessages.length > 0) {
            setMessages(prev => [...prev, ...newMessages]);
          }
        } else {
          // In 1:1 mode, only add the selected agent's response
          const response = responses[chatMode];
          if (response) {
            setMessages(prev => [...prev, {
              id: Date.now(),
              sender: chatMode,
              content: response,
              timestamp: new Date()
            }]);
          }
        }
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Error running project');
    } finally {
      setLoading(false);
    }
  };

  const getAgentInfo = (senderId: string) => {
    return agents.find(a => a.id === senderId);
  };

  const filteredMessages = chatMode === 'team'
    ? messages
    : messages.filter(m => m.sender === 'user' || m.sender === chatMode);

  // Load history when sheet opens
  const loadHistory = async () => {
    try {
      const res = await fetch('/api/conversations');
      const data = await res.json();
      if (data.success) {
        setHistoryProjects(data.projects);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const loadProjectConversation = async (projectIdToLoad: number) => {
    try {
      const res = await fetch(`/api/conversations?projectId=${projectIdToLoad}`);
      const data = await res.json();
      if (data.success) {
        // Convert conversations to messages
        const loadedMessages: Message[] = data.conversations.map((conv: any) => ({
          id: conv.id,
          sender: conv.from_agent_id === 1 ? 'ceo' :
                 conv.from_agent_id === 2 ? 'designer' :
                 conv.from_agent_id === 3 ? 'engineer' : 'user',
          content: conv.message,
          timestamp: new Date(conv.created_at)
        }));
        setMessages(loadedMessages);
        setProjectId(projectIdToLoad);
        setSheetOpen(false);
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
    }
  };

  return (
    <div className="h-screen bg-[#0A0A0A] flex flex-col overflow-hidden">
      {/* Top Header - Fixed */}
      <div className="flex-shrink-0 bg-[#1A1A1A] border-b border-[#2A2A2A] px-4 py-3 safe-area-top">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {chatMode === 'team' ? (
              <>
                <span className="text-2xl">👥</span>
                <div>
                  <h2 className="text-base font-bold text-[#E0E0E0]">Team Meeting</h2>
                  <p className="text-xs text-[#808080]">CEO × Designer × Engineer</p>
                </div>
              </>
            ) : (
              <>
                <span className="text-2xl">{getAgentInfo(chatMode)?.icon}</span>
                <div>
                  <h2 className="text-base font-bold text-[#E0E0E0]">
                    {getAgentInfo(chatMode)?.name}
                  </h2>
                  <p className="text-xs text-[#808080]">{getAgentInfo(chatMode)?.role}</p>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Dashboard Link */}
            <a
              href="/dashboard"
              className="px-3 py-1.5 bg-[#00FF41]/10 border border-[#00FF41]/30 rounded text-sm text-[#00FF41] hover:bg-[#00FF41]/20 transition-colors font-mono"
            >
              Dashboard
            </a>

            {/* Conversation Switcher Button */}
            <button
              onClick={() => {
                setSheetOpen(true);
                setSheetView('conversations');
                loadHistory();
              }}
              className="p-2 rounded-full hover:bg-[#2A2A2A] transition-colors"
            >
              <svg className="w-6 h-6 text-[#00FF41]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {filteredMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-[#808080] max-w-xs">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-sm">Start a conversation with your {chatMode === 'team' ? 'team' : 'agent'}</p>
            </div>
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const agent = msg.sender !== 'user' ? getAgentInfo(msg.sender) : null;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender !== 'user' && (
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center text-lg shadow-sm">
                      {agent?.icon}
                    </div>
                  </div>
                )}

                <div className={`max-w-[80%] ${msg.sender === 'user' ? 'text-right' : ''}`}>
                  {msg.sender !== 'user' && (
                    <div className="flex items-center gap-2 mb-1 ml-1">
                      <span className="text-xs font-semibold" style={{ color: agent?.color }}>
                        {agent?.name}
                      </span>
                      <span className="text-xs text-[#808080]">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  )}

                  <div
                    className={`rounded-2xl p-3 shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-[#00FF41] text-[#0A0A0A]'
                        : 'bg-[#1A1A1A] text-[#E0E0E0] border border-[#2A2A2A]'
                    }`}
                  >
                    <MessageContent content={msg.content} isUser={msg.sender === 'user'} />
                  </div>

                  {msg.sender === 'user' && (
                    <div className="text-xs text-[#808080] mt-1 mr-1">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-[#00FF41] flex items-center justify-center text-lg">
                      👤
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })
        )}

        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-2"
          >
            <div className="w-8 h-8 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center">
              <span className="animate-pulse">⚡</span>
            </div>
            <div className="bg-[#1A1A1A] rounded-2xl p-3 border border-[#2A2A2A]">
              <span className="text-[#808080] text-sm">
                {chatMode === 'team' ? 'Team is thinking...' : `${getAgentInfo(chatMode)?.name} is thinking...`}
              </span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Smart Input Zone - Fixed at Bottom */}
      <div className="flex-shrink-0 bg-[#1A1A1A] border-t border-[#2A2A2A] p-4 safe-area-bottom">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          {/* Input Field */}
          <div className="flex-1 bg-[#0A0A0A] rounded-3xl px-4 py-2 min-h-[44px] flex items-center border border-[#2A2A2A] focus-within:border-[#00FF41] transition-colors">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Message ${chatMode === 'team' ? 'team' : getAgentInfo(chatMode)?.name}...`}
              className="w-full bg-transparent resize-none outline-none text-[#E0E0E0] placeholder-[#808080] max-h-[100px]"
              rows={1}
              disabled={loading}
              style={{
                height: 'auto',
                minHeight: '28px',
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${Math.min(target.scrollHeight, 100)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
          </div>

          {/* Send Button - Thumb-friendly */}
          <motion.button
            type="submit"
            disabled={loading || !message.trim()}
            whileTap={{ scale: 0.95 }}
            className="flex-shrink-0 w-11 h-11 bg-[#00FF41] disabled:bg-[#2A2A2A] text-[#0A0A0A] disabled:text-[#808080] rounded-full flex items-center justify-center shadow-lg disabled:shadow-none transition-all"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </motion.button>
        </form>
      </div>

      {/* Bottom Sheet - Conversation Switcher */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheetOpen(false)}
              className="fixed inset-0 bg-black/20 z-40"
            />

            {/* Bottom Sheet */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-[#1A1A1A] rounded-t-3xl shadow-2xl z-50 max-h-[70vh] flex flex-col"
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-[#2A2A2A] rounded-full" />
              </div>

              {/* Header with Tabs */}
              <div className="px-6 pb-4 border-b border-[#2A2A2A]">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setSheetView('conversations')}
                    className={`text-lg font-bold transition-colors ${
                      sheetView === 'conversations' ? 'text-[#00FF41]' : 'text-[#808080]'
                    }`}
                  >
                    Conversations
                  </button>
                  <button
                    onClick={() => setSheetView('history')}
                    className={`text-lg font-bold transition-colors ${
                      sheetView === 'history' ? 'text-[#00FF41]' : 'text-[#808080]'
                    }`}
                  >
                    History
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {sheetView === 'conversations' ? (
                  // Conversation List
                  <>
                {/* Team Meeting */}
                <motion.button
                  onClick={() => {
                    setChatMode('team');
                    setSheetOpen(false);
                  }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full px-6 py-4 flex items-center gap-4 border-b border-[#2A2A2A] ${
                    chatMode === 'team' ? 'bg-[#00FF41]/10' : 'hover:bg-[#0A0A0A]'
                  }`}
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-[#00FF41] to-[#00D4FF] rounded-full flex items-center justify-center text-2xl">
                    👥
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-semibold text-[#E0E0E0]">Team Meeting</h3>
                    <p className="text-sm text-[#808080]">All agents collaborate</p>
                  </div>
                  {chatMode === 'team' && (
                    <div className="w-2 h-2 bg-[#00FF41] rounded-full" />
                  )}
                </motion.button>

                {/* Individual Agents */}
                {agents.map((agent) => (
                  <motion.button
                    key={agent.id}
                    onClick={() => {
                      setChatMode(agent.id);
                      setSheetOpen(false);
                    }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full px-6 py-4 flex items-center gap-4 border-b border-[#2A2A2A] ${
                      chatMode === agent.id ? 'bg-[#00FF41]/10' : 'hover:bg-[#0A0A0A]'
                    }`}
                  >
                    <div className="w-12 h-12 bg-[#0A0A0A] border-2 rounded-full flex items-center justify-center text-2xl shadow-sm"
                         style={{ borderColor: agent.color }}>
                      {agent.icon}
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-[#E0E0E0]">{agent.name}</h3>
                      <p className="text-sm text-[#808080]">{agent.role}</p>
                    </div>
                    {chatMode === agent.id && (
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: agent.color }} />
                    )}
                  </motion.button>
                ))}
                  </>
                ) : (
                  // History View
                  <>
                    {historyProjects.length === 0 ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="text-center text-[#808080]">
                          <p className="text-sm">No conversation history yet</p>
                        </div>
                      </div>
                    ) : (
                      historyProjects.map((project) => (
                        <motion.button
                          key={project.id}
                          onClick={() => loadProjectConversation(project.id)}
                          whileTap={{ scale: 0.98 }}
                          className="w-full px-6 py-4 flex flex-col gap-2 border-b border-[#2A2A2A] hover:bg-[#0A0A0A] text-left"
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-[#E0E0E0] truncate flex-1">
                              {project.description.substring(0, 50)}
                              {project.description.length > 50 ? '...' : ''}
                            </h3>
                            <span className="text-xs text-[#808080] ml-2">
                              {project.message_count} msgs
                            </span>
                          </div>
                          {project.last_message && (
                            <p className="text-xs text-[#808080] truncate">
                              {project.last_message.substring(0, 80)}...
                            </p>
                          )}
                          <span className="text-xs text-[#808080]">
                            {new Date(project.created_at).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </motion.button>
                      ))
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Safe Area Styles */}
      <style jsx global>{`
        .safe-area-top {
          padding-top: max(12px, env(safe-area-inset-top));
        }
        .safe-area-bottom {
          padding-bottom: max(16px, env(safe-area-inset-bottom));
        }
      `}</style>
    </div>
  );
}
