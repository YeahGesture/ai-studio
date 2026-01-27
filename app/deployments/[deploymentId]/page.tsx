'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

interface Deployment {
  id: number;
  vercel_deployment_id: string;
  deployment_url: string;
  git_branch: string;
  status: string;
  build_logs: string | null;
  created_at: string;
  completed_at: string | null;
}

interface DeploymentLog {
  timestamp: string;
  text: string;
  type: string;
}

export default function DeploymentPage() {
  const params = useParams();
  const deploymentId = params.deploymentId as string;

  const [deployment, setDeployment] = useState<Deployment | null>(null);
  const [logs, setLogs] = useState<DeploymentLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDeployment();
    const interval = setInterval(() => {
      if (deployment?.status === 'BUILDING' || deployment?.status === 'QUEUED') {
        loadDeployment();
      }
    }, 5000); // Poll every 5 seconds while building

    return () => clearInterval(interval);
  }, [deploymentId, deployment?.status]);

  const loadDeployment = async () => {
    try {
      const res = await fetch(`/api/deployments/${deploymentId}`);
      const data = await res.json();

      if (data.success) {
        setDeployment(data.deployment);
        if (data.logs) {
          setLogs(data.logs);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⚙️</div>
          <p className="text-[#E0E0E0]">Loading deployment...</p>
        </div>
      </div>
    );
  }

  if (error || !deployment) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">❌</div>
          <p className="text-[#E0E0E0] mb-2">Failed to load deployment</p>
          <p className="text-[#808080] text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    READY: '#00FF41',
    BUILDING: '#33CCFF',
    QUEUED: '#FFAA00',
    ERROR: '#FF3366',
    CANCELED: '#808080',
  };

  const statusIcons: Record<string, string> = {
    READY: '✅',
    BUILDING: '🏗️',
    QUEUED: '⏳',
    ERROR: '❌',
    CANCELED: '🚫',
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <a
            href="/dashboard"
            className="text-[#00FF41] hover:underline text-sm mb-4 inline-block"
          >
            ← Back to Dashboard
          </a>
          <h1 className="text-2xl font-bold text-[#E0E0E0] mb-2">
            Deployment Details
          </h1>
          <p className="text-[#808080] font-mono text-sm">
            {deployment.vercel_deployment_id}
          </p>
        </div>

        {/* Status Card */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">
                {statusIcons[deployment.status] || '📦'}
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#E0E0E0]">
                  {deployment.status}
                </h2>
                <p className="text-sm text-[#808080]">
                  Branch: {deployment.git_branch}
                </p>
              </div>
            </div>

            {deployment.deployment_url && deployment.status === 'READY' && (
              <a
                href={deployment.deployment_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-[#00FF41] text-[#0A0A0A] rounded font-semibold hover:bg-[#00CC33] transition-colors"
              >
                Visit Site →
              </a>
            )}
          </div>

          {/* Timeline */}
          <div className="border-t border-[#2A2A2A] pt-4 mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#808080]">Created</span>
              <span className="text-[#E0E0E0]">
                {new Date(deployment.created_at).toLocaleString()}
              </span>
            </div>

            {deployment.completed_at && (
              <div className="flex justify-between text-sm">
                <span className="text-[#808080]">Completed</span>
                <span className="text-[#E0E0E0]">
                  {new Date(deployment.completed_at).toLocaleString()}
                </span>
              </div>
            )}

            {deployment.deployment_url && (
              <div className="flex justify-between text-sm">
                <span className="text-[#808080]">URL</span>
                <a
                  href={deployment.deployment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00FF41] hover:underline font-mono"
                >
                  {deployment.deployment_url}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Build Logs */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg overflow-hidden">
          <div className="bg-[#0A0A0A] px-4 py-3 border-b border-[#2A2A2A]">
            <h3 className="text-sm font-bold text-[#E0E0E0]">Build Logs</h3>
          </div>

          <div className="p-4 max-h-96 overflow-y-auto font-mono text-xs">
            {logs.length === 0 ? (
              <p className="text-[#808080]">No logs available yet...</p>
            ) : (
              <div className="space-y-1">
                {logs.map((log, index) => (
                  <div key={index} className="flex gap-2">
                    <span className="text-[#606060] flex-shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="text-[#E0E0E0]">{log.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Auto-refresh indicator */}
        {(deployment.status === 'BUILDING' || deployment.status === 'QUEUED') && (
          <div className="mt-4 text-center">
            <p className="text-xs text-[#808080]">
              Auto-refreshing every 5 seconds...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
