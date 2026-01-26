'use client';

import { useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import PRReviewCenter from './pr-review/page';
import AgentManagement from './agents/page';
import Analytics from './analytics/page';
import WorkQueue from './queue/page';

type TabType = 'pr-review' | 'agents' | 'analytics' | 'queue';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('agents');

  // Keyboard shortcuts
  useHotkeys('1', () => setActiveTab('pr-review'));
  useHotkeys('2', () => setActiveTab('agents'));
  useHotkeys('3', () => setActiveTab('analytics'));
  useHotkeys('4', () => setActiveTab('queue'));

  const tabs: { id: TabType; label: string; shortcut: string }[] = [
    { id: 'pr-review', label: 'PR Review Center', shortcut: '1' },
    { id: 'agents', label: 'Agent Management', shortcut: '2' },
    { id: 'analytics', label: 'Analytics', shortcut: '3' },
    { id: 'queue', label: 'Work Queue', shortcut: '4' },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E0E0E0]">
      {/* Header */}
      <div className="border-b border-[#00FF41]/20">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#00FF41] font-mono">
                ⚡ AI Studio Dashboard
              </h1>
              <p className="text-sm text-[#E0E0E0]/60 mt-1">
                Manage your AI agent team
              </p>
            </div>
            <a
              href="/"
              className="px-4 py-2 bg-[#1A1A1A] border border-[#00FF41]/30 rounded text-sm text-[#00FF41] hover:bg-[#00FF41]/10 transition-colors"
            >
              ← Back to Chat
            </a>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#00FF41]/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  px-6 py-3 font-mono text-sm border-b-2 transition-colors relative
                  ${
                    activeTab === tab.id
                      ? 'border-[#00FF41] text-[#00FF41] bg-[#00FF41]/5'
                      : 'border-transparent text-[#E0E0E0]/60 hover:text-[#E0E0E0] hover:bg-[#1A1A1A]/50'
                  }
                `}
              >
                {tab.label}
                <span className="ml-2 text-xs opacity-50">[{tab.shortcut}]</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'pr-review' && <PRReviewCenter />}
        {activeTab === 'agents' && <AgentManagement />}
        {activeTab === 'analytics' && <Analytics />}
        {activeTab === 'queue' && <WorkQueue />}
      </div>
    </div>
  );
}
