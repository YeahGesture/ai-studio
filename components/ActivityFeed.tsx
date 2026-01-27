'use client';

import { useState, useEffect, useRef } from 'react';

interface Activity {
  id: number;
  agent_name: string;
  agent_role: string;
  activity_type: string;
  details: string | null;
  file_path: string | null;
  status: string;
  created_at: string;
}

interface ActivityFeedProps {
  projectId: number;
  limit?: number;
  autoScroll?: boolean;
}

const activityIcons: Record<string, string> = {
  file_read: '📖',
  file_write: '✍️',
  file_list: '📂',
  git_commit: '💾',
  git_push: '🚀',
  pr_create: '🔀',
  deploy_start: '🏗️',
  deploy_complete: '✅',
  deploy_failed: '❌',
};

const activityColors: Record<string, string> = {
  completed: '#00FF41',
  awaiting_approval: '#FFAA00',
  in_progress: '#33CCFF',
  failed: '#FF3366',
  pending: '#808080',
};

export function ActivityFeed({ projectId, limit = 10, autoScroll = true }: ActivityFeedProps) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [connected, setConnected] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    // Connect to SSE stream
    const eventSource = new EventSource(`/api/projects/${projectId}/activity/stream`);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      console.log('ActivityFeed: Connected to stream');
      setConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'initial') {
          setActivities(data.activities);
        } else if (data.type === 'activities' && data.activities.length > 0) {
          setActivities((prev) => [...data.activities, ...prev]);
        }
        // Ignore heartbeats
      } catch (error) {
        console.error('Error parsing SSE data:', error);
      }
    };

    eventSource.onerror = () => {
      console.error('ActivityFeed: Connection error');
      setConnected(false);
    };

    return () => {
      eventSource.close();
    };
  }, [projectId]);

  // Auto-scroll to new activities
  useEffect(() => {
    if (autoScroll && feedRef.current) {
      feedRef.current.scrollTop = 0; // Scroll to top since newest are at top
    }
  }, [activities, autoScroll]);

  const filteredActivities = selectedAgent
    ? activities.filter((a) => a.agent_name === selectedAgent)
    : activities;

  const displayedActivities = filteredActivities.slice(0, limit);

  const uniqueAgents = Array.from(new Set(activities.map((a) => a.agent_name)));

  return (
    <div className="flex flex-col h-full bg-[#0A0A0A] rounded-lg border border-[#2A2A2A]">
      {/* Header */}
      <div className="flex-shrink-0 px-4 py-3 border-b border-[#2A2A2A] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-[#E0E0E0]">Activity Feed</h3>
          <div
            className={`w-2 h-2 rounded-full ${
              connected ? 'bg-[#00FF41]' : 'bg-[#808080]'
            }`}
            title={connected ? 'Connected' : 'Disconnected'}
          />
        </div>

        {/* Agent Filter */}
        {uniqueAgents.length > 1 && (
          <select
            value={selectedAgent || ''}
            onChange={(e) => setSelectedAgent(e.target.value || null)}
            className="text-xs bg-[#1A1A1A] text-[#E0E0E0] border border-[#2A2A2A] rounded px-2 py-1 outline-none focus:border-[#00FF41]"
          >
            <option value="">All Agents</option>
            {uniqueAgents.map((agent) => (
              <option key={agent} value={agent}>
                {agent}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Activity List */}
      <div ref={feedRef} className="flex-1 overflow-y-auto p-3 space-y-2">
        {displayedActivities.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-[#808080]">
              <div className="text-2xl mb-2">⚡</div>
              <p className="text-xs">No activity yet</p>
            </div>
          </div>
        ) : (
          displayedActivities.map((activity) => (
            <div
              key={activity.id}
              className="bg-[#1A1A1A] rounded-lg p-3 border border-[#2A2A2A] hover:border-[#3A3A3A] transition-colors"
            >
              <div className="flex items-start gap-3">
                {/* Icon */}
                <div className="flex-shrink-0 text-xl mt-0.5">
                  {activityIcons[activity.activity_type] || '🔧'}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#E0E0E0]">
                      {activity.agent_name}
                    </span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: `${activityColors[activity.status]}20`,
                        color: activityColors[activity.status],
                      }}
                    >
                      {activity.status}
                    </span>
                  </div>

                  <p className="text-xs text-[#E0E0E0] mb-1">
                    {activity.activity_type.replace(/_/g, ' ')}
                  </p>

                  {activity.file_path && (
                    <p className="text-xs text-[#808080] font-mono truncate">
                      {activity.file_path}
                    </p>
                  )}

                  {activity.details && (
                    <p className="text-xs text-[#808080] mt-1">
                      {activity.details}
                    </p>
                  )}

                  <p className="text-xs text-[#606060] mt-1">
                    {new Date(activity.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {filteredActivities.length > limit && (
        <div className="flex-shrink-0 px-4 py-2 border-t border-[#2A2A2A] text-center">
          <p className="text-xs text-[#808080]">
            Showing {limit} of {filteredActivities.length} activities
          </p>
        </div>
      )}
    </div>
  );
}
