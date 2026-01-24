export interface Agent {
  id: number | string;
  name: string;
  role: string;
  expertise: string;
  backstory: string;
  status: 'active' | 'thinking' | 'idle';
  icon?: string;
  color?: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  status: string;
  mode: string;
  created_at: Date;
}
