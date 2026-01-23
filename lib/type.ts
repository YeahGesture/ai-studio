export interface AgentActivity {
  id: string;
  agentId: string;
  timestamp: Date;
  type: 'decision' | 'action' | 'collaboration' | 'thinking';
  status: 'completed' | 'in-progress' | 'failed';
  title: string;
  description: string;
  reasoning?: string;
  metadata: {
    duration?: number;
    confidence?: number;
    collaborators?: string[];
    handoffTo?: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
  };
}

export interface Agent {
  id: number;
  name: string;
  role: string;
  expertise: string;
  backstory: string;
  status?: 'active' | 'idle' | 'thinking' | 'offline';
}

export interface Project {
  id: number;
  title: string;
  description: string;
  status: string;
  created_at: string;
}

export interface Conversation {
  id: number;
  project_id: number;
  from_agent_id: number;
  to_agent_id: number | null;
  message: string;
  created_at: string;
}