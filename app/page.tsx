'use client';

import { useState } from 'react';
import { MessageContent } from '@/components/MessageContent';
import { ModeToggle } from '@/components/ModeToggle';
import { motion, AnimatePresence } from 'framer-motion';

interface AgentResponse {
  ceo: string;
  designer: string;
  engineer: string;
}

interface Message {
  id: number;
  sender: 'user' | 'ceo' | 'designer' | 'engineer' | 'backend' | 'cultural' | 'financial' | 'crypto' | 'data' | 'ux_researcher' | 'presenter';
  content: string;
  timestamp: Date;
}

type ChatMode = 'team' | 'product' | 'engineering' | 'analysts' | 'ceo' | 'designer' | 'engineer' | 'backend' | 'cultural' | 'financial' | 'crypto' | 'data' | 'ux_researcher' | 'presenter';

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
  const [operationMode, setOperationMode] = useState<'manual' | 'autonomous' | null>(null);
  const [projectId, setProjectId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [historyProjects, setHistoryProjects] = useState<HistoryProject[]>([]);
  const [sheetView, setSheetView] = useState<'conversations' | 'history'>('conversations');
  const [conversationLoaded, setConversationLoaded] = useState(false);
  const [currentAgentProjects, setCurrentAgentProjects] = useState<HistoryProject[]>([]);

  // All team members
  const agents = [
    {
      id: 'ceo' as const,
      name: 'CEO',
      role: 'Chief Executive Officer',
      expertise: 'Strategic vision and decision-making',
      backstory: 'Seasoned executive with 15+ years leading product companies',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '🎯',
      color: '#0066FF',
      team: 'product'
    },
    {
      id: 'designer' as const,
      name: 'Lead Designer',
      role: 'Head of Design',
      expertise: 'UI/UX design and visual identity',
      backstory: 'Award-winning designer with agency and startup background',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '🎨',
      color: '#FF6B00',
      team: 'product'
    },
    {
      id: 'engineer' as const,
      name: 'Frontend Engineer',
      role: 'Senior Frontend Developer',
      expertise: 'React, Next.js, TypeScript, Tailwind CSS',
      backstory: 'Full-stack specialist who loves the frontend',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '💻',
      color: '#00CC66',
      team: 'engineering'
    },
    {
      id: 'backend' as const,
      name: 'Backend Engineer',
      role: 'Senior Backend Developer',
      expertise: 'API design, databases, server architecture',
      backstory: 'Systems architect with deep backend expertise',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '⚙️',
      color: '#9966FF',
      team: 'engineering'
    },
    {
      id: 'cultural' as const,
      name: 'Cultural Analyst',
      role: 'Cultural Trends Researcher',
      expertise: 'Social movements, cultural trends, zeitgeist',
      backstory: 'Anthropologist studying modern culture',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '🌍',
      color: '#FF1493',
      team: 'analysts'
    },
    {
      id: 'financial' as const,
      name: 'Financial Analyst',
      role: 'Market & Business Analyst',
      expertise: 'Market analysis, financial modeling, business strategy',
      backstory: 'Former investment banker turned startup advisor',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '💰',
      color: '#FFD700',
      team: 'analysts'
    },
    {
      id: 'crypto' as const,
      name: 'Crypto Analyst',
      role: 'Web3 & Blockchain Researcher',
      expertise: 'Cryptocurrency, DeFi, blockchain technology',
      backstory: 'Early Bitcoin adopter and Web3 researcher',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '₿',
      color: '#F7931A',
      team: 'analysts'
    },
    {
      id: 'data' as const,
      name: 'Data Analyst',
      role: 'Quantitative Researcher',
      expertise: 'Data analysis, statistics, pattern recognition',
      backstory: 'Data scientist with ML background',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '📊',
      color: '#00CED1',
      team: 'analysts'
    },
    {
      id: 'ux_researcher' as const,
      name: 'Design Researcher',
      role: 'User Experience Researcher',
      expertise: 'User research, usability testing, behavioral analysis',
      backstory: 'UX researcher focused on human-centered design',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '🔍',
      color: '#FF69B4',
      team: 'product'
    },
    {
      id: 'presenter' as const,
      name: 'Presentation Designer',
      role: 'Visual Communication Specialist',
      expertise: 'Slide decks, visual storytelling, presentations',
      backstory: 'Former TEDx designer, pitch deck specialist',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '📊',
      color: '#8A2BE2',
      team: 'product'
    }
  ];

  // Team groupings
  const teamGroups = {
    all: { name: 'Full Team', icon: '👥', members: agents.map(a => a.id) },
    product: { name: 'Product Team', icon: '🎨', members: agents.filter(a => a.team === 'product').map(a => a.id) },
    engineering: { name: 'Engineering', icon: '⚡', members: agents.filter(a => a.team === 'engineering').map(a => a.id) },
    analysts: { name: 'Analysts', icon: '📈', members: agents.filter(a => a.team === 'analysts').map(a => a.id) }
  };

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
      // Use different endpoints based on chat mode
      const isTeamMode = ['team', 'product', 'engineering', 'analysts'].includes(chatMode);

      if (isTeamMode) {
        // Team mode with smart routing
        // Use run-team API if operationMode is selected (can write files)
        // Otherwise use run-project (read-only chat)
        const endpoint = operationMode ? '/api/run-team' : '/api/run-project';

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectBrief: userMessage.content,
            projectId: projectId,
            mode: operationMode,
            // Pass specific agents for team groups
            agents: chatMode === 'team' ? undefined : teamGroups[chatMode as keyof typeof teamGroups]?.members.map(id => {
              const agent = agents.find(a => a.id === id);
              return agent?.name;
            }).filter(Boolean)
          }),
        });

        const data = await res.json();

        if (data.success) {
          const responses = data.responses;
          setProjectId(data.projectId);

          // Add all agent responses (all 10 possible agents)
          const newMessages: Message[] = [];
          const baseTimestamp = Date.now();
          let msgIndex = 1;

          const agentMapping = [
            { key: 'ceo', sender: 'ceo' as const },
            { key: 'designer', sender: 'designer' as const },
            { key: 'engineer', sender: 'engineer' as const },
            { key: 'backend', sender: 'backend' as const },
            { key: 'cultural', sender: 'cultural' as const },
            { key: 'financial', sender: 'financial' as const },
            { key: 'crypto', sender: 'crypto' as const },
            { key: 'data', sender: 'data' as const },
            { key: 'ux_researcher', sender: 'ux_researcher' as const },
            { key: 'presenter', sender: 'presenter' as const },
          ];

          for (const { key, sender } of agentMapping) {
            if (responses[key]) {
              newMessages.push({
                id: baseTimestamp + msgIndex++,
                sender: sender,
                content: responses[key],
                timestamp: new Date()
              });
            }
          }

          if (newMessages.length > 0) {
            setMessages(prev => [...prev, ...newMessages]);
          }

          // Show selected agents info if using smart routing
          if (data.selectedAgents && data.selectedAgents.length > 0) {
            console.log('🎯 Smart routing used:', data.selectedAgents.join(', '));
          }
        } else {
          alert('Error: ' + data.error);
        }
      } else {
        // 1:1 mode: individual agent with FULL MEMORY
        // Create project if first message
        let currentProjectId = projectId;
        if (!currentProjectId) {
          // Create a new project for this conversation
          const createRes = await fetch('/api/run-project', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectBrief: `1:1 with ${chatMode}` }),
          });
          const createData = await createRes.json();
          if (createData.success) {
            currentProjectId = createData.projectId;
            setProjectId(currentProjectId);
          }
        }

        // Get agent name
        const agentNames: Record<string, string> = {
          ceo: 'CEO',
          designer: 'Lead Designer',
          engineer: 'Frontend Engineer'
        };

        // Call individual agent with memory
        const res = await fetch('/api/agent-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentName: agentNames[chatMode],
            message: message,
            projectId: currentProjectId
          }),
        });

        const data = await res.json();

        if (data.success) {
          // Ensure sender is a valid agent ID (not a team mode)
          const validSender = ['ceo', 'designer', 'engineer', 'backend', 'cultural', 'financial', 'crypto', 'data', 'ux_researcher', 'presenter'].includes(chatMode)
            ? chatMode as Message['sender']
            : 'ceo' as Message['sender'];

          setMessages(prev => [...prev, {
            id: Date.now(),
            sender: validSender,
            content: data.response,
            timestamp: new Date()
          }]);
        } else {
          alert('Error: ' + data.error);
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      alert('Error sending message');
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
        setConversationLoaded(true);
        setSheetOpen(false);
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
    }
  };

  // Load agent-specific conversation history
  const loadAgentConversations = async (agentName: string) => {
    try {
      const res = await fetch(`/api/agent-conversations?agentName=${encodeURIComponent(agentName)}`);
      const data = await res.json();
      if (data.success) {
        setCurrentAgentProjects(data.projects);

        // If there's a recent conversation, load it
        if (data.mostRecentProjectId) {
          await loadProjectConversation(data.mostRecentProjectId);
        } else {
          // No previous conversations, start fresh
          setMessages([]);
          setProjectId(null);
          setConversationLoaded(false);
        }
      }
    } catch (error) {
      console.error('Error loading agent conversations:', error);
    }
  };

  // Handle chat mode changes
  const handleChatModeChange = async (newMode: ChatMode) => {
    setChatMode(newMode);

    if (newMode === 'team') {
      // Load most recent team conversation or start fresh
      await loadHistory();
      if (historyProjects.length > 0) {
        await loadProjectConversation(historyProjects[0].id);
      }
    } else {
      // Load agent-specific conversations
      const agentNames: Record<string, string> = {
        ceo: 'CEO',
        designer: 'Lead Designer',
        engineer: 'Frontend Engineer'
      };
      await loadAgentConversations(agentNames[newMode]);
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
                  <p className="text-xs text-[#808080]">All agents collaborate</p>
                </div>
              </>
            ) : ['product', 'engineering', 'analysts'].includes(chatMode) ? (
              <>
                <span className="text-2xl">{teamGroups[chatMode as keyof typeof teamGroups]?.icon}</span>
                <div>
                  <h2 className="text-base font-bold text-[#E0E0E0]">{teamGroups[chatMode as keyof typeof teamGroups]?.name}</h2>
                  <p className="text-xs text-[#808080]">{teamGroups[chatMode as keyof typeof teamGroups]?.members.length} members</p>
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

            {/* New Conversation Button */}
            {messages.length > 0 && (
              <button
                onClick={() => {
                  setMessages([]);
                  setProjectId(null);
                  setConversationLoaded(false);
                  setOperationMode(null); // Reset mode for new conversation
                }}
                className="px-3 py-1.5 bg-[#2A2A2A] border border-[#3A3A3A] rounded text-sm text-[#E0E0E0] hover:bg-[#3A3A3A] transition-colors"
                title="Start new conversation"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            )}

            {/* Conversation Switcher Button */}
            <button
              onClick={() => {
                setSheetOpen(true);
                setSheetView('conversations');
                if (chatMode === 'team') {
                  loadHistory();
                } else {
                  const agentNames: Record<string, string> = {
                    ceo: 'CEO',
                    designer: 'Lead Designer',
                    engineer: 'Frontend Engineer'
                  };
                  loadAgentConversations(agentNames[chatMode]);
                }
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
        {/* Conversation Continuity Indicator */}
        {conversationLoaded && messages.length > 0 && (
          <div className="flex items-center justify-center py-2">
            <div className="bg-[#00FF41]/10 border border-[#00FF41]/30 rounded-full px-4 py-1.5 flex items-center gap-2">
              <svg className="w-4 h-4 text-[#00FF41]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-xs text-[#00FF41] font-medium">
                Continuing from {messages[0]?.timestamp.toLocaleDateString()}
              </span>
            </div>
          </div>
        )}

        {filteredMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-[#808080] max-w-xs">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-sm">Start a conversation with your {chatMode === 'team' ? 'team' : 'agent'}</p>
              <p className="text-xs mt-2 text-[#606060]">
                {chatMode !== 'team' && 'They remember everything from past conversations'}
              </p>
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
        {/* Mode Toggle - Show for team modes when no mode selected */}
        {['team', 'product', 'engineering', 'analysts'].includes(chatMode) && !operationMode && (
          <div className="mb-4">
            <ModeToggle value={operationMode} onChange={(mode) => setOperationMode(mode)} />
          </div>
        )}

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
                    Switch
                  </button>
                  <button
                    onClick={() => {
                      setSheetView('history');
                      // Load appropriate history
                      if (chatMode === 'team') {
                        loadHistory();
                      } else {
                        const agentNames: Record<string, string> = {
                          ceo: 'CEO',
                          designer: 'Lead Designer',
                          engineer: 'Frontend Engineer'
                        };
                        loadAgentConversations(agentNames[chatMode]);
                      }
                    }}
                    className={`text-lg font-bold transition-colors ${
                      sheetView === 'history' ? 'text-[#00FF41]' : 'text-[#808080]'
                    }`}
                  >
                    History
                    {chatMode !== 'team' && currentAgentProjects.length > 0 && (
                      <span className="ml-2 text-xs bg-[#00FF41]/20 text-[#00FF41] px-2 py-0.5 rounded-full">
                        {currentAgentProjects.length}
                      </span>
                    )}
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
                    handleChatModeChange('team');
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

                {/* Team Groups */}
                <div className="px-6 py-2 bg-[#0A0A0A]">
                  <h4 className="text-xs font-semibold text-[#808080] uppercase">Team Groups</h4>
                </div>

                {Object.entries(teamGroups)
                  .filter(([key]) => key !== 'all') // Skip 'all' as we already have Team Meeting
                  .map(([key, group]) => (
                    <motion.button
                      key={key}
                      onClick={() => {
                        handleChatModeChange(key as ChatMode);
                        setSheetOpen(false);
                      }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full px-6 py-4 flex items-center gap-4 border-b border-[#2A2A2A] ${
                        chatMode === key ? 'bg-[#00FF41]/10' : 'hover:bg-[#0A0A0A]'
                      }`}
                    >
                      <div className="w-12 h-12 bg-[#0A0A0A] border-2 border-[#3A3A3A] rounded-full flex items-center justify-center text-2xl">
                        {group.icon}
                      </div>
                      <div className="flex-1 text-left">
                        <h3 className="font-semibold text-[#E0E0E0]">{group.name}</h3>
                        <p className="text-sm text-[#808080]">{group.members.length} members</p>
                      </div>
                      {chatMode === key && (
                        <div className="w-2 h-2 bg-[#00FF41] rounded-full" />
                      )}
                    </motion.button>
                  ))
                }

                {/* Individual Agents */}
                <div className="px-6 py-2 bg-[#0A0A0A]">
                  <h4 className="text-xs font-semibold text-[#808080] uppercase">1:1 Chats</h4>
                </div>

                {agents.map((agent) => (
                  <motion.button
                    key={agent.id}
                    onClick={() => {
                      handleChatModeChange(agent.id as ChatMode);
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
                    {/* Show agent-specific history in 1:1 mode */}
                    {chatMode !== 'team' && (
                      <div className="px-6 py-3 bg-[#0A0A0A] border-b border-[#2A2A2A]">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{getAgentInfo(chatMode)?.icon}</span>
                          <div>
                            <h4 className="text-sm font-semibold text-[#E0E0E0]">
                              {getAgentInfo(chatMode)?.name} Conversations
                            </h4>
                            <p className="text-xs text-[#808080]">
                              {currentAgentProjects.length} conversation{currentAgentProjects.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {(chatMode === 'team' ? historyProjects : currentAgentProjects).length === 0 ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="text-center text-[#808080]">
                          <div className="text-3xl mb-2">📝</div>
                          <p className="text-sm">No conversation history yet</p>
                          <p className="text-xs mt-1 text-[#606060]">
                            Start chatting to build your history
                          </p>
                        </div>
                      </div>
                    ) : (
                      (chatMode === 'team' ? historyProjects : currentAgentProjects).map((project) => (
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
