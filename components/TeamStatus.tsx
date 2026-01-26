'use client';

import { useState, useEffect } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AgentStatus {
  id: number;
  name: string;
  role: string;
  status: 'idle' | 'thinking' | 'working' | 'complete';
  currentTask?: string;
  progress?: number;
}

interface TeamStatusProps {
  sessionId?: number;
  onComplete?: () => void;
}

export default function TeamStatus({ sessionId, onComplete }: TeamStatusProps) {
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      fetchDefaultStatus();
      return;
    }

    // Poll for session status every 2 seconds
    const interval = setInterval(() => {
      fetchSessionStatus(sessionId);
    }, 2000);

    return () => clearInterval(interval);
  }, [sessionId]);

  const fetchDefaultStatus = async () => {
    try {
      const response = await fetch('/api/agents');
      const data = await response.json();

      if (data.success) {
        setAgents(data.agents.map((agent: any) => ({
          id: agent.id,
          name: agent.name,
          role: agent.role,
          status: 'idle' as const,
        })));
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch agents:', error);
      setLoading(false);
    }
  };

  const fetchSessionStatus = async (sessionId: number) => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}/status`);
      const data = await response.json();

      if (data.success) {
        setAgents(data.agents);

        // Check if all agents are complete
        const allComplete = data.agents.every((a: AgentStatus) => a.status === 'complete');
        if (allComplete && onComplete) {
          onComplete();
        }
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch session status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working':
        return 'bg-primary text-primary-foreground';
      case 'thinking':
        return 'bg-yellow-500 text-yellow-900';
      case 'complete':
        return 'bg-green-500 text-green-900';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'working':
        return '⚙️';
      case 'thinking':
        return '💭';
      case 'complete':
        return '✓';
      default:
        return '○';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Loading team status...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-mono flex items-center gap-2">
          <span className="text-primary">👥</span>
          Team Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
          >
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                {agent.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-sm font-semibold">
                  {agent.name}
                </span>
                <Badge
                  variant="outline"
                  className={`text-xs ${getStatusColor(agent.status)}`}
                >
                  {getStatusIcon(agent.status)} {agent.status}
                </Badge>
              </div>

              <div className="text-xs text-muted-foreground truncate">
                {agent.role}
              </div>

              {agent.currentTask && (
                <div className="text-xs text-muted-foreground mt-1 italic">
                  {agent.currentTask}
                </div>
              )}

              {agent.progress !== undefined && agent.status === 'working' && (
                <div className="mt-2">
                  <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${agent.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
