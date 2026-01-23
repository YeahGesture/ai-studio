'use client';

import { useState } from 'react';
import { AgentCard } from '@/components/AgentCard';

interface AgentResponse {
  ceo: string;
  designer: string;
  engineer: string;
}

export default function Home() {
  const [projectBrief, setProjectBrief] = useState('');
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState<AgentResponse | null>(null);
  const [projectId, setProjectId] = useState<number | null>(null);

  // Mock agents data with status
  const agents = [
    {
      id: 1,
      name: 'CEO',
      role: 'Chief Executive Officer',
      expertise: 'Strategic vision and decision-making',
      backstory: 'Seasoned executive with 15+ years leading product companies',
      status: loading ? 'thinking' as const : (responses ? 'idle' as const : 'active' as const)
    },
    {
      id: 2,
      name: 'Lead Designer',
      role: 'Head of Design',
      expertise: 'UI/UX design and visual identity',
      backstory: 'Award-winning designer with agency and startup background',
      status: loading ? 'thinking' as const : (responses ? 'idle' as const : 'active' as const)
    },
    {
      id: 3,
      name: 'Frontend Engineer',
      role: 'Senior Frontend Developer',
      expertise: 'React, Next.js, TypeScript, Tailwind CSS',
      backstory: 'Full-stack specialist who loves the frontend',
      status: loading ? 'thinking' as const : (responses ? 'idle' as const : 'active' as const)
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResponses(null);

    try {
      const res = await fetch('/api/run-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectBrief }),
      });

      const data = await res.json();
      
      if (data.success) {
        setResponses(data.responses);
        setProjectId(data.projectId);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Error running project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] terminal-overlay">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Terminal Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[#00FF41] font-mono text-sm">●</span>
            <span className="text-[#808080] font-mono text-xs">SYSTEM ONLINE</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#E0E0E0] mb-2 terminal-glow">
            <span className="text-[#00FF41]">&gt;</span> AI STUDIO
          </h1>
          <p className="text-[#B0B0B0] font-mono text-sm">
            [ AUTONOMOUS 3-AGENT TEAM: CEO × DESIGNER × ENGINEER ]
          </p>
        </div>

        {/* Command Input */}
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="bg-[#1A1A1A] rounded-lg border border-[#2A2A2A] p-4 focus-within:border-[#00FF41] transition-colors">
            <label className="text-[#00FF41] font-mono text-xs mb-2 block">
              [ PROJECT BRIEF ]
            </label>
            <textarea
              value={projectBrief}
              onChange={(e) => setProjectBrief(e.target.value)}
              placeholder="Describe your project... (e.g., 'Build a landing page for a meditation app')"
              className="w-full h-32 bg-transparent text-[#E0E0E0] border-none focus:outline-none resize-none font-mono text-sm"
              disabled={loading}
            />
          </div>
          
          <button
            type="submit"
            disabled={loading || !projectBrief.trim()}
            className="w-full mt-4 bg-[#00FF41] hover:bg-[#00FF41]/80 disabled:bg-[#2A2A2A] disabled:text-[#808080] text-[#0A0A0A] font-bold py-3 px-6 rounded-lg transition-all font-mono uppercase tracking-wider shadow-[0_0_20px_rgba(0,255,65,0.3)] disabled:shadow-none"
          >
            {loading ? '[ AGENTS PROCESSING... ]' : '[ EXECUTE PROJECT ]'}
          </button>
        </form>

        {/* Agent Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {agents.map((agent) => (
            <div 
              key={agent.id}
              className="bg-[#1A1A1A] rounded-lg p-4 border border-[#2A2A2A] hover:border-[#00FF41]/50 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${
                  agent.status === 'active' ? 'bg-[#00FF41] animate-pulse-soft' :
                  agent.status === 'thinking' ? 'bg-[#FFB000] animate-blink' :
                  'bg-gray-500'
                }`} />
                <span className="text-xs font-mono text-[#808080] uppercase">
                  {agent.status}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#E0E0E0] font-mono">
                {agent.name}
              </h3>
              <p className="text-xs text-[#808080] mt-1">{agent.role}</p>
            </div>
          ))}
        </div>

        {/* Agent Responses */}
        {responses && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-[#00FF41] font-mono text-sm">●</span>
              <span className="text-[#808080] font-mono text-xs">EXECUTION COMPLETE</span>
            </div>

            <AgentCard 
              agent={agents[0]} 
              response={responses.ceo}
            />

            <AgentCard 
              agent={agents[1]} 
              response={responses.designer}
            />

            <AgentCard 
              agent={agents[2]} 
              response={responses.engineer}
            />
          </div>
        )}
      </div>
    </div>
  );
}