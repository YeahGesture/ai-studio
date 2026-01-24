'use client';

import { useState } from 'react';
import { MessageContent } from '@/components/MessageContent';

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

export default function Home() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatMode, setChatMode] = useState<ChatMode>('team');
  const [projectId, setProjectId] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
      color: '#00D4FF'
    },
    {
      id: 'designer' as const,
      name: 'Lead Designer',
      role: 'Head of Design',
      expertise: 'UI/UX design and visual identity',
      backstory: 'Award-winning designer with agency and startup background',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '🎨',
      color: '#FFB000'
    },
    {
      id: 'engineer' as const,
      name: 'Frontend Engineer',
      role: 'Senior Frontend Developer',
      expertise: 'React, Next.js, TypeScript, Tailwind CSS',
      backstory: 'Full-stack specialist who loves the frontend',
      status: loading ? 'thinking' as const : 'active' as const,
      icon: '💻',
      color: '#00FF41'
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
          // In team mode, add all responses
          if (responses.ceo) {
            setMessages(prev => [...prev, {
              id: Date.now() + 1,
              sender: 'ceo',
              content: responses.ceo,
              timestamp: new Date()
            }]);
          }
          if (responses.designer) {
            setMessages(prev => [...prev, {
              id: Date.now() + 2,
              sender: 'designer',
              content: responses.designer,
              timestamp: new Date()
            }]);
          }
          if (responses.engineer) {
            setMessages(prev => [...prev, {
              id: Date.now() + 3,
              sender: 'engineer',
              content: responses.engineer,
              timestamp: new Date()
            }]);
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

  return (
    <div className="min-h-screen bg-[#0A0A0A] terminal-overlay flex relative">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-10 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar - Team */}
      <div className={`fixed md:relative w-80 h-full bg-[#0F0F0F] border-r border-[#2A2A2A] flex flex-col z-20 transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        {/* Header */}
        <div className="p-6 border-b border-[#2A2A2A]">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[#00FF41] font-mono text-sm">●</span>
            <span className="text-[#808080] font-mono text-xs">SYSTEM ONLINE</span>
          </div>
          <h1 className="text-2xl font-bold text-[#E0E0E0] terminal-glow">
            <span className="text-[#00FF41]">&gt;</span> AI STUDIO
          </h1>
        </div>

        {/* Team Meeting Button */}
        <div className="p-4 border-b border-[#2A2A2A]">
          <button
            onClick={() => setChatMode('team')}
            className={`w-full p-4 rounded-lg border-2 transition-all font-mono text-sm ${
              chatMode === 'team'
                ? 'bg-[#00FF41]/10 border-[#00FF41] text-[#00FF41]'
                : 'bg-[#1A1A1A] border-[#2A2A2A] text-[#B0B0B0] hover:border-[#00FF41]/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">👥</span>
              <div className="text-left">
                <div className="font-bold">TEAM MEETING</div>
                <div className="text-xs opacity-70">All agents</div>
              </div>
            </div>
          </button>
        </div>

        {/* Agents List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="text-xs font-mono text-[#808080] mb-3 px-2">
            [ 1:1 CONVERSATIONS ]
          </div>
          {agents.map((agent) => (
            <button
              key={agent.id}
              onClick={() => setChatMode(agent.id)}
              className={`w-full p-4 rounded-lg border transition-all text-left ${
                chatMode === agent.id
                  ? 'bg-[#1A1A1A] border-[#00FF41]'
                  : 'bg-[#1A1A1A] border-[#2A2A2A] hover:border-[#00FF41]/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{agent.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-bold text-[#E0E0E0] font-mono">
                      {agent.name}
                    </h3>
                    <div className={`w-2 h-2 rounded-full ${
                      agent.status === 'active' ? 'bg-[#00FF41] animate-pulse-soft' :
                      agent.status === 'thinking' ? 'bg-[#FFB000] animate-blink' :
                      'bg-gray-500'
                    }`} />
                  </div>
                  <p className="text-xs text-[#808080]">{agent.role}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col w-full md:w-auto">
        {/* Chat Header */}
        <div className="h-16 border-b border-[#2A2A2A] px-4 md:px-6 flex items-center justify-between">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 text-[#00FF41] hover:bg-[#1A1A1A] rounded"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-3">
            {chatMode === 'team' ? (
              <>
                <span className="text-2xl">👥</span>
                <div>
                  <h2 className="text-lg font-bold text-[#E0E0E0] font-mono">Team Meeting</h2>
                  <p className="text-xs text-[#808080]">CEO × Designer × Engineer</p>
                </div>
              </>
            ) : (
              <>
                <span className="text-2xl">{getAgentInfo(chatMode)?.icon}</span>
                <div>
                  <h2 className="text-lg font-bold text-[#E0E0E0] font-mono">
                    {getAgentInfo(chatMode)?.name}
                  </h2>
                  <p className="text-xs text-[#808080]">{getAgentInfo(chatMode)?.role}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {filteredMessages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-[#808080] font-mono text-sm">
                <p className="mb-2">[ NO MESSAGES ]</p>
                <p className="text-xs">Start a conversation with your {chatMode === 'team' ? 'team' : 'agent'}</p>
              </div>
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const agent = msg.sender !== 'user' ? getAgentInfo(msg.sender) : null;

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender !== 'user' && (
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center text-xl">
                        {agent?.icon}
                      </div>
                    </div>
                  )}

                  <div className={`max-w-2xl ${msg.sender === 'user' ? 'text-right' : ''}`}>
                    {msg.sender !== 'user' && (
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold" style={{ color: agent?.color }}>
                          {agent?.name}
                        </span>
                        <span className="text-xs text-[#808080]">
                          {msg.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    )}

                    <div
                      className={`rounded-lg p-4 ${
                        msg.sender === 'user'
                          ? 'bg-[#00FF41] text-[#0A0A0A]'
                          : 'bg-[#1A1A1A] text-[#E0E0E0] border border-[#2A2A2A]'
                      }`}
                    >
                      <MessageContent content={msg.content} isUser={msg.sender === 'user'} />
                    </div>

                    {msg.sender === 'user' && (
                      <div className="text-xs text-[#808080] mt-1">
                        {msg.timestamp.toLocaleTimeString()}
                      </div>
                    )}
                  </div>

                  {msg.sender === 'user' && (
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-[#00FF41] flex items-center justify-center text-xl">
                        👤
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center">
                  <span className="text-[#FFB000] animate-blink">⚡</span>
                </div>
              </div>
              <div className="bg-[#1A1A1A] rounded-lg p-4 border border-[#2A2A2A]">
                <span className="text-[#808080] font-mono text-sm">
                  {chatMode === 'team' ? 'Team is thinking...' : `${getAgentInfo(chatMode)?.name} is thinking...`}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-[#2A2A2A] p-4 md:p-6">
          <form onSubmit={handleSubmit}>
            <div className="bg-[#1A1A1A] rounded-lg border border-[#2A2A2A] p-4 focus-within:border-[#00FF41] transition-colors">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Message ${chatMode === 'team' ? 'the team' : getAgentInfo(chatMode)?.name}...`}
                className="w-full h-24 md:h-32 bg-transparent text-[#E0E0E0] border-none focus:outline-none resize-none text-sm"
                disabled={loading}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleSubmit(e);
                  }
                }}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-[#808080] font-mono">
                  {chatMode === 'team' ? '[ TEAM CHAT ]' : `[ 1:1 WITH ${getAgentInfo(chatMode)?.name.toUpperCase()} ]`}
                </span>
                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                  className="bg-[#00FF41] hover:bg-[#00FF41]/80 disabled:bg-[#2A2A2A] disabled:text-[#808080] text-[#0A0A0A] font-bold py-3 px-6 md:py-4 md:px-10 rounded-lg transition-all font-mono text-xs md:text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(0,255,65,0.3)] disabled:shadow-none"
                >
                  {loading ? 'SENDING...' : 'SEND'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
