'use client';

import { useState, useEffect, use } from 'react';
import { formatDistanceToNow } from 'date-fns';

interface PRFile {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
}

interface PRData {
  pr: {
    number: number;
    title: string;
    body: string;
    state: string;
    draft: boolean;
    created_at: string;
    user: { login: string; avatar_url: string };
    head: { ref: string };
    base: { ref: string };
    mergeable: boolean;
    merged: boolean;
  };
  files: PRFile[];
  commits: any[];
  reviews: any[];
}

export default function PRReview({ params }: { params: Promise<{ number: string }> }) {
  const resolvedParams = use(params);
  const prNumber = resolvedParams.number;

  const [data, setData] = useState<PRData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<PRFile | null>(null);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    fetchPR();
  }, [prNumber]);

  const fetchPR = async () => {
    try {
      const response = await fetch(`/api/github/pr/${prNumber}`);
      const result = await response.json();
      setData(result);
      if (result.files?.length > 0) {
        setSelectedFile(result.files[0]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching PR:', error);
      setLoading(false);
    }
  };

  const handleAction = async (action: 'approve' | 'request_changes' | 'merge') => {
    if (action !== 'merge' && !feedback.trim() && action === 'request_changes') {
      alert('Please provide feedback for requested changes');
      return;
    }

    setSubmitting(true);
    try {
      // Use the review endpoint for all actions (including merge)
      const response = await fetch(`/api/github/pr/${prNumber}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, feedback }),
      });

      const result = await response.json();

      if (result.success) {
        if (action === 'merge') {
          alert('PR merged successfully! 🎉');
          window.location.href = '/dashboard';
        } else if (action === 'approve') {
          alert('PR approved! ✅');
          // Offer to merge
          if (confirm('Would you like to merge this PR now?')) {
            handleAction('merge');
            return;
          }
          window.location.href = '/dashboard';
        } else {
          alert('Feedback sent to agents! They will learn from this. 🧠');
          window.location.href = '/dashboard';
        }
      } else {
        // Handle the "can't approve your own PR" error
        if (result.canMergeDirectly) {
          const shouldMerge = confirm(
            `${result.error}\n\nWould you like to merge this PR directly instead?`
          );
          if (shouldMerge) {
            handleAction('merge');
            return;
          }
        } else {
          alert(`Action failed: ${result.error}`);
        }
      }
    } catch (error) {
      console.error('Action error:', error);
      alert('Action failed. Check console for details.');
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#E0E0E0] flex items-center justify-center">
        <div className="text-[#00FF41]">Loading PR...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#E0E0E0] flex items-center justify-center">
        <div className="text-red-400">Failed to load PR</div>
      </div>
    );
  }

  const totalAdditions = data.files.reduce((sum, f) => sum + f.additions, 0);
  const totalDeletions = data.files.reduce((sum, f) => sum + f.deletions, 0);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E0E0E0]">
      {/* Header */}
      <div className="border-b border-[#00FF41]/20 bg-[#1A1A1A]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <a
                href="/dashboard"
                className="text-[#00FF41] hover:text-[#00FF41]/80"
              >
                ← Back
              </a>
              <div className="h-6 w-px bg-[#00FF41]/20" />
              <h1 className="text-xl font-bold text-[#00FF41] font-mono">
                PR #{data.pr.number}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {data.pr.merged ? (
                <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded text-sm text-purple-400">
                  Merged
                </span>
              ) : data.pr.state === 'closed' ? (
                <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 rounded text-sm text-red-400">
                  Closed
                </span>
              ) : (
                <span className="px-3 py-1 bg-green-500/10 border border-green-500/30 rounded text-sm text-green-400">
                  Open
                </span>
              )}
            </div>
          </div>

          <h2 className="text-2xl font-bold text-[#E0E0E0] mb-2">
            {data.pr.title}
          </h2>

          <div className="flex items-center gap-4 text-sm text-[#E0E0E0]/60">
            <div className="flex items-center gap-2">
              <img
                src={data.pr.user.avatar_url}
                alt={data.pr.user.login}
                className="w-6 h-6 rounded-full"
              />
              <span>{data.pr.user.login}</span>
            </div>
            <span>•</span>
            <span>{formatDistanceToNow(new Date(data.pr.created_at))} ago</span>
            <span>•</span>
            <span className="text-green-400">+{totalAdditions}</span>
            <span className="text-red-400">-{totalDeletions}</span>
            <span>•</span>
            <span>{data.files.length} files changed</span>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      {!data.pr.merged && data.pr.state === 'open' && (
        <div className="border-b border-[#00FF41]/20 bg-[#0A0A0A]">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={() => handleAction('merge')}
                disabled={submitting}
                className="px-6 py-2 bg-[#00FF41]/10 border border-[#00FF41] rounded text-[#00FF41] hover:bg-[#00FF41]/20 font-mono font-bold disabled:opacity-50 transition-colors"
              >
                ⚡ Merge Directly
              </button>
              <button
                onClick={() => handleAction('approve')}
                disabled={submitting}
                className="px-6 py-2 bg-green-500/10 border border-green-500/30 rounded text-green-400 hover:bg-green-500/20 font-mono font-bold disabled:opacity-50"
              >
                ✓ Approve (if not your PR)
              </button>
              <button
                onClick={() => setShowFeedback(!showFeedback)}
                className="px-6 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded text-yellow-400 hover:bg-yellow-500/20 font-mono font-bold"
              >
                💬 Request Changes
              </button>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to close this PR without merging?')) {
                    alert('Close functionality coming soon - for now, close on GitHub');
                  }
                }}
                className="px-6 py-2 bg-red-500/10 border border-red-500/30 rounded text-red-400 hover:bg-red-500/20 font-mono font-bold"
              >
                ✕ Close
              </button>
            </div>

            {/* Helper text */}
            <div className="mt-3 text-xs text-[#808080] font-mono">
              💡 Since this PR was created by your agents using your GitHub account, use <span className="text-[#00FF41]">Merge Directly</span> to merge it. (GitHub doesn&apos;t allow approving your own PRs)
            </div>

            {showFeedback && (
              <div className="mt-4 p-4 bg-[#1A1A1A] border border-[#00FF41]/30 rounded">
                <label className="block text-sm font-mono text-[#00FF41] mb-2">
                  Feedback for Agents
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Explain what needs to be changed... (e.g., 'Add error handling to the API route' or 'The button color should be more subtle')"
                  className="w-full bg-[#0A0A0A] border border-[#00FF41]/30 rounded p-3 text-sm text-[#E0E0E0] focus:outline-none focus:border-[#00FF41]"
                  rows={4}
                />
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleAction('request_changes')}
                    disabled={submitting || !feedback.trim()}
                    className="px-4 py-2 bg-[#00FF41] text-[#0A0A0A] font-mono font-bold rounded hover:bg-[#00FF41]/90 disabled:opacity-50"
                  >
                    {submitting ? 'Sending...' : 'Send Feedback'}
                  </button>
                  <button
                    onClick={() => setShowFeedback(false)}
                    className="px-4 py-2 bg-[#1A1A1A] border border-[#00FF41]/30 rounded text-[#E0E0E0] hover:bg-[#00FF41]/10"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: File List */}
          <div className="lg:col-span-1">
            <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-4 sticky top-6">
              <h3 className="text-sm font-bold text-[#00FF41] mb-3 font-mono">
                Files Changed ({data.files.length})
              </h3>
              <div className="space-y-1 max-h-[600px] overflow-y-auto">
                {data.files.map((file) => (
                  <button
                    key={file.filename}
                    onClick={() => setSelectedFile(file)}
                    className={`
                      w-full text-left px-3 py-2 rounded text-xs font-mono transition-colors
                      ${
                        selectedFile?.filename === file.filename
                          ? 'bg-[#00FF41]/10 border border-[#00FF41]/30 text-[#00FF41]'
                          : 'bg-[#0A0A0A] text-[#E0E0E0]/80 hover:bg-[#0A0A0A]/50 hover:text-[#E0E0E0]'
                      }
                    `}
                  >
                    <div className="truncate">{file.filename}</div>
                    <div className="flex items-center gap-2 mt-1 text-[10px]">
                      <span className="text-green-400">+{file.additions}</span>
                      <span className="text-red-400">-{file.deletions}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: File Diff */}
          <div className="lg:col-span-3">
            {selectedFile ? (
              <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg">
                <div className="border-b border-[#00FF41]/20 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-sm text-[#00FF41]">
                      {selectedFile.filename}
                    </h3>
                    <div className="flex items-center gap-3 text-xs">
                      <span
                        className={`
                          px-2 py-1 rounded border
                          ${
                            selectedFile.status === 'added'
                              ? 'bg-green-500/10 border-green-500/30 text-green-400'
                              : selectedFile.status === 'removed'
                              ? 'bg-red-500/10 border-red-500/30 text-red-400'
                              : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                          }
                        `}
                      >
                        {selectedFile.status}
                      </span>
                      <span className="text-green-400">
                        +{selectedFile.additions}
                      </span>
                      <span className="text-red-400">
                        -{selectedFile.deletions}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 max-h-[700px] overflow-auto">
                  {selectedFile.patch ? (
                    <pre className="text-xs font-mono leading-relaxed">
                      {selectedFile.patch.split('\n').map((line, idx) => (
                        <div
                          key={idx}
                          className={`
                            px-2 py-0.5
                            ${
                              line.startsWith('+')
                                ? 'bg-green-500/10 text-green-400'
                                : line.startsWith('-')
                                ? 'bg-red-500/10 text-red-400'
                                : line.startsWith('@@')
                                ? 'bg-blue-500/10 text-blue-400'
                                : 'text-[#E0E0E0]/80'
                            }
                          `}
                        >
                          {line}
                        </div>
                      ))}
                    </pre>
                  ) : (
                    <div className="text-center py-12 text-[#E0E0E0]/40">
                      {selectedFile.status === 'added'
                        ? 'New file (no diff to show)'
                        : selectedFile.status === 'removed'
                        ? 'File deleted'
                        : 'Binary file or no changes to display'}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-12 text-center">
                <p className="text-[#E0E0E0]/60">Select a file to view changes</p>
              </div>
            )}

            {/* PR Description */}
            {data.pr.body && (
              <div className="mt-6 bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6">
                <h3 className="text-sm font-bold text-[#00FF41] mb-3 font-mono">
                  Description
                </h3>
                <div className="prose prose-invert prose-sm max-w-none text-[#E0E0E0]/80 whitespace-pre-wrap">
                  {data.pr.body}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
