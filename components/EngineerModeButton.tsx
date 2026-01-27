'use client';

import { useState } from 'react';

interface EngineerModeButtonProps {
  agentName: string;
  onTaskComplete?: (result: any) => void;
}

export function EngineerModeButton({ agentName, onTaskComplete }: EngineerModeButtonProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [task, setTask] = useState('');
  const [mode, setMode] = useState<'manual' | 'autonomous'>('manual');
  const [loading, setLoading] = useState(false);

  const handleExecute = async () => {
    if (!task.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/engineer-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, agentName, mode }),
      });

      const data = await res.json();

      if (data.success) {
        alert(
          data.needsApproval
            ? `Changes ready for approval! View at /approvals/${data.approvalId}`
            : `Task complete! PR created: ${data.pr_url}`
        );
        onTaskComplete?.(data);
        setShowDialog(false);
        setTask('');
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      alert(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowDialog(true)}
        className="px-3 py-1.5 bg-gradient-to-r from-[#00FF41] to-[#00CC33] text-[#0A0A0A] rounded font-semibold hover:from-[#00CC33] hover:to-[#00AA2A] transition-all flex items-center gap-2"
      >
        <span>⚡</span>
        <span>Execute Mode</span>
      </button>

      {showDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg max-w-2xl w-full p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#E0E0E0]">
                ⚡ Engineer Mode - {agentName}
              </h2>
              <button
                onClick={() => setShowDialog(false)}
                className="text-[#808080] hover:text-[#E0E0E0]"
              >
                ✕
              </button>
            </div>

            {/* Description */}
            <p className="text-sm text-[#808080] mb-4">
              In Engineer Mode, {agentName} can actually write code, commit changes, and
              create PRs - just like Claude Code.
            </p>

            {/* Task Input */}
            <div className="mb-4">
              <label className="text-sm font-semibold text-[#E0E0E0] mb-2 block">
                What should {agentName} build?
              </label>
              <textarea
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="e.g., Add a dark mode toggle to the header..."
                className="w-full bg-[#0A0A0A] text-[#E0E0E0] border border-[#2A2A2A] rounded px-3 py-2 text-sm outline-none focus:border-[#00FF41] resize-none"
                rows={4}
              />
            </div>

            {/* Mode Selection */}
            <div className="mb-6">
              <label className="text-sm font-semibold text-[#E0E0E0] mb-2 block">
                Execution Mode
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setMode('manual')}
                  className={`p-3 rounded border-2 transition-all text-left ${
                    mode === 'manual'
                      ? 'border-[#00FF41] bg-[#00FF41]/10'
                      : 'border-[#2A2A2A] bg-[#0A0A0A]'
                  }`}
                >
                  <div className="font-semibold text-sm text-[#E0E0E0] mb-1">
                    🎯 Manual
                  </div>
                  <div className="text-xs text-[#808080]">
                    Approve changes before they're applied
                  </div>
                </button>

                <button
                  onClick={() => setMode('autonomous')}
                  className={`p-3 rounded border-2 transition-all text-left ${
                    mode === 'autonomous'
                      ? 'border-[#FFAA00] bg-[#FFAA00]/10'
                      : 'border-[#2A2A2A] bg-[#0A0A0A]'
                  }`}
                >
                  <div className="font-semibold text-sm text-[#E0E0E0] mb-1">
                    🚀 Autonomous
                  </div>
                  <div className="text-xs text-[#808080]">
                    Execute immediately, review PR later
                  </div>
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleExecute}
                disabled={loading || !task.trim()}
                className="flex-1 px-4 py-3 bg-[#00FF41] text-[#0A0A0A] rounded font-semibold hover:bg-[#00CC33] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Executing...' : '⚡ Execute Task'}
              </button>

              <button
                onClick={() => setShowDialog(false)}
                disabled={loading}
                className="px-4 py-3 bg-[#2A2A2A] text-[#E0E0E0] rounded hover:bg-[#3A3A3A] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
