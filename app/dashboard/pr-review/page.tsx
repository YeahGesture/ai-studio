'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';

interface PullRequest {
  number: number;
  title: string;
  html_url: string;
  state: string;
  created_at: string;
  user: {
    login: string;
  };
  head: {
    ref: string;
  };
  draft: boolean;
}

export default function PRReviewCenter() {
  const [prs, setPrs] = useState<PullRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'open' | 'draft'>('open');

  useEffect(() => {
    fetchPRs();
  }, []);

  const fetchPRs = async () => {
    try {
      const response = await fetch('/api/github/pulls');
      const data = await response.json();
      setPrs(data.pulls || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching PRs:', error);
      setLoading(false);
    }
  };

  const extractProjectId = (branchName: string): string | null => {
    const match = branchName.match(/project-(\d+)/);
    return match ? match[1] : null;
  };

  const extractAgentName = (branchName: string): string => {
    if (branchName.includes('ceo')) return 'CEO';
    if (branchName.includes('designer')) return 'Designer';
    if (branchName.includes('engineer')) return 'Engineer';
    return 'Unknown';
  };

  const filteredPRs = prs.filter((pr) => {
    if (filter === 'draft') return pr.draft;
    if (filter === 'open') return !pr.draft && pr.state === 'open';
    return true;
  });

  const aiStudioPRs = filteredPRs.filter((pr) =>
    pr.head.ref.startsWith('ai-studio/')
  );

  if (loading) {
    return (
      <div className="text-center py-12 text-[#00FF41]">Loading PRs...</div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#00FF41] font-mono">
            Pull Request Review Center
          </h2>
          <p className="text-sm text-[#E0E0E0]/60 mt-1">
            Review work created by your AI agents
          </p>
        </div>
        <button
          onClick={fetchPRs}
          className="px-4 py-2 bg-[#1A1A1A] border border-[#00FF41]/30 rounded text-sm text-[#00FF41] hover:bg-[#00FF41]/10"
        >
          Refresh
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'open', 'draft'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`
              px-4 py-2 rounded font-mono text-sm border transition-colors
              ${
                filter === f
                  ? 'bg-[#00FF41]/10 border-[#00FF41] text-[#00FF41]'
                  : 'bg-[#1A1A1A] border-[#00FF41]/30 text-[#E0E0E0] hover:border-[#00FF41]/60'
              }
            `}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* PR List */}
      {aiStudioPRs.length === 0 ? (
        <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-12 text-center">
          <p className="text-[#E0E0E0]/60 mb-4">No AI Studio PRs found</p>
          <p className="text-sm text-[#E0E0E0]/40">
            PRs from agents will appear here when they create work
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {aiStudioPRs.map((pr) => {
            const projectId = extractProjectId(pr.head.ref);
            const agent = extractAgentName(pr.head.ref);

            return (
              <div
                key={pr.number}
                className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6 hover:border-[#00FF41]/60 transition-colors"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-mono text-[#00FF41]">
                        #{pr.number}
                      </span>
                      {projectId && (
                        <span className="px-2 py-0.5 bg-[#00FF41]/10 border border-[#00FF41]/30 rounded text-xs text-[#00FF41]">
                          Project {projectId}
                        </span>
                      )}
                      <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/30 rounded text-xs text-blue-400">
                        {agent}
                      </span>
                      {pr.draft && (
                        <span className="px-2 py-0.5 bg-yellow-500/10 border border-yellow-500/30 rounded text-xs text-yellow-400">
                          Draft
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[#E0E0E0] mb-2">
                      {pr.title}
                    </h3>
                    <p className="text-sm text-[#E0E0E0]/60">
                      Branch: <code className="text-[#00FF41]">{pr.head.ref}</code>
                    </p>
                    <p className="text-xs text-[#E0E0E0]/40 mt-2">
                      Created {formatDistanceToNow(new Date(pr.created_at))} ago
                      by {pr.user.login}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={`/review/${pr.number}`}
                      className="px-4 py-2 bg-[#00FF41] text-[#0A0A0A] rounded text-sm font-bold hover:bg-[#00FF41]/90"
                    >
                      Review in App →
                    </a>
                    <a
                      href={pr.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-[#0A0A0A] border border-[#00FF41]/30 rounded text-sm text-[#00FF41] hover:bg-[#00FF41]/10"
                    >
                      View on GitHub
                    </a>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex gap-2 pt-4 border-t border-[#00FF41]/20">
                  <button
                    onClick={() =>
                      window.open(`${pr.html_url}/files`, '_blank')
                    }
                    className="px-3 py-1.5 bg-[#0A0A0A] border border-[#00FF41]/30 rounded text-xs text-[#E0E0E0] hover:text-[#00FF41] hover:border-[#00FF41]/60"
                  >
                    View Changes
                  </button>
                  <button
                    onClick={() =>
                      window.open(
                        `${pr.html_url}#pullrequestreview-comment`,
                        '_blank'
                      )
                    }
                    className="px-3 py-1.5 bg-green-500/10 border border-green-500/30 rounded text-xs text-green-400 hover:bg-green-500/20"
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() =>
                      window.open(
                        `${pr.html_url}#pullrequestreview-comment`,
                        '_blank'
                      )
                    }
                    className="px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/30 rounded text-xs text-yellow-400 hover:bg-yellow-500/20"
                  >
                    Request Changes
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
