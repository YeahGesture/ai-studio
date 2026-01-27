'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface FileChange {
  path: string;
  content: string;
  action: string;
}

interface Approval {
  id: number;
  agent_name: string;
  agent_role: string;
  project_title: string;
  project_description: string;
  approval_type: string;
  file_changes: FileChange[];
  git_branch: string;
  commit_message: string;
  status: string;
  created_at: string;
}

export default function ApprovalPage() {
  const params = useParams();
  const router = useRouter();
  const approvalId = params.approvalId as string;

  const [approval, setApproval] = useState<Approval | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<FileChange | null>(null);
  const [feedback, setFeedback] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadApproval();
  }, [approvalId]);

  const loadApproval = async () => {
    try {
      const res = await fetch(`/api/approvals/${approvalId}`);
      const data = await res.json();

      if (data.success) {
        setApproval(data.approval);
        if (data.approval.file_changes?.length > 0) {
          setSelectedFile(data.approval.file_changes[0]);
        }
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action: 'approve' | 'reject') => {
    if (!approval) return;

    setActionLoading(true);
    try {
      // Update approval status
      const res = await fetch(`/api/approvals/${approvalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, feedback }),
      });

      const data = await res.json();

      if (data.success) {
        if (action === 'approve') {
          // Execute the approved changes
          const executeRes = await fetch(`/api/approvals/${approvalId}/execute`, {
            method: 'POST',
          });

          const executeData = await executeRes.json();

          if (executeData.success) {
            alert(
              `Changes approved and executed!\n\nPR created: ${executeData.pr_url}`
            );
            router.push('/dashboard');
          } else {
            alert(`Approval succeeded but execution failed: ${executeData.error}`);
          }
        } else {
          alert('Changes rejected. Feedback has been saved.');
          router.push('/dashboard');
        }
      } else {
        alert(`Failed to ${action}: ${data.error}`);
      }
    } catch (err) {
      alert(`Error: ${err}`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⚙️</div>
          <p className="text-[#E0E0E0]">Loading approval...</p>
        </div>
      </div>
    );
  }

  if (error || !approval) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">❌</div>
          <p className="text-[#E0E0E0] mb-2">Failed to load approval</p>
          <p className="text-[#808080] text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0A0A0A] flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 bg-[#1A1A1A] border-b border-[#2A2A2A] px-6 py-4">
        <a
          href="/dashboard"
          className="text-[#00FF41] hover:underline text-sm mb-3 inline-block"
        >
          ← Back to Dashboard
        </a>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#E0E0E0] mb-1">
              Approval Request from {approval.agent_name}
            </h1>
            <p className="text-sm text-[#808080]">
              {approval.project_title} • Manual Mode
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-[#FFAA00]/20 text-[#FFAA00] rounded text-sm">
              Awaiting Review
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* File Tree */}
        <div className="w-64 bg-[#1A1A1A] border-r border-[#2A2A2A] overflow-y-auto">
          <div className="p-4">
            <h2 className="text-xs font-bold text-[#808080] uppercase mb-3">
              Files ({approval.file_changes?.length || 0})
            </h2>

            <div className="space-y-1">
              {approval.file_changes?.map((file, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                    selectedFile?.path === file.path
                      ? 'bg-[#00FF41]/10 text-[#00FF41] border border-[#00FF41]/30'
                      : 'text-[#E0E0E0] hover:bg-[#0A0A0A]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs">
                      {file.action === 'created' ? '✓' :
                       file.action === 'modified' ? '○' :
                       file.action === 'deleted' ? '✗' : '•'}
                    </span>
                    <span className="truncate font-mono">{file.path}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* File Content Viewer */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedFile ? (
            <>
              {/* File Header */}
              <div className="flex-shrink-0 bg-[#1A1A1A] border-b border-[#2A2A2A] px-6 py-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-sm text-[#E0E0E0]">
                    {selectedFile.path}
                  </h3>
                  <span className="text-xs px-2 py-1 bg-[#00FF41]/20 text-[#00FF41] rounded">
                    {selectedFile.action}
                  </span>
                </div>
              </div>

              {/* File Content */}
              <div className="flex-1 overflow-y-auto p-6">
                <pre className="font-mono text-xs text-[#E0E0E0] bg-[#1A1A1A] p-4 rounded border border-[#2A2A2A] overflow-x-auto">
                  {selectedFile.content}
                </pre>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[#808080]">Select a file to view</p>
            </div>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex-shrink-0 bg-[#1A1A1A] border-t border-[#2A2A2A] p-6">
        <div className="max-w-4xl mx-auto">
          {/* Commit Message */}
          <div className="mb-4">
            <h3 className="text-sm font-bold text-[#E0E0E0] mb-2">
              Commit Message
            </h3>
            <pre className="font-mono text-xs text-[#808080] bg-[#0A0A0A] p-3 rounded border border-[#2A2A2A] whitespace-pre-wrap">
              {approval.commit_message}
            </pre>
          </div>

          {/* Feedback */}
          <div className="mb-4">
            <label className="text-sm font-bold text-[#E0E0E0] mb-2 block">
              Feedback (optional)
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Provide feedback for the agent..."
              className="w-full bg-[#0A0A0A] text-[#E0E0E0] border border-[#2A2A2A] rounded px-3 py-2 text-sm outline-none focus:border-[#00FF41] resize-none"
              rows={2}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleAction('approve')}
              disabled={actionLoading}
              className="px-6 py-3 bg-[#00FF41] text-[#0A0A0A] rounded font-semibold hover:bg-[#00CC33] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {actionLoading ? 'Processing...' : 'Approve & Execute'}
            </button>

            <button
              onClick={() => handleAction('reject')}
              disabled={actionLoading}
              className="px-6 py-3 bg-[#FF3366] text-white rounded font-semibold hover:bg-[#CC2952] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reject
            </button>

            <button
              onClick={() => router.push('/dashboard')}
              disabled={actionLoading}
              className="px-6 py-3 bg-[#2A2A2A] text-[#E0E0E0] rounded hover:bg-[#3A3A3A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
