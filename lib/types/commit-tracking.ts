export interface Repository {
  id: number;
  name: string;
  owner: string;
  full_name: string;
  default_branch: string;
  created_at: Date;
  updated_at: Date;
}

export interface Commit {
  id: number;
  repository_id: number;
  sha: string;
  author_name: string;
  author_email: string;
  message: string;
  committed_at: Date;
  created_at: Date;
}

export interface CommitReminder {
  id: number;
  repository_id: number;
  agent_id?: number;
  project_id?: number;
  last_commit_sha?: string;
  last_commit_at?: Date;
  reminder_threshold_hours: number;
  last_reminder_sent_at?: Date;
  is_active: boolean;
  created_at: Date;
}

export interface CommitStats {
  id: number;
  repository_id: number;
  date: Date;
  commit_count: number;
  unique_authors: number;
  lines_added: number;
  lines_removed: number;
  created_at: Date;
}

export interface CommitActivity {
  repository: Repository;
  last_commit?: Commit;
  hours_since_last_commit?: number;
  should_remind: boolean;
  daily_stats: CommitStats[];
}

export interface CommitReminderConfig {
  repository_id: number;
  agent_id?: number;
  project_id?: number;
  reminder_threshold_hours: number;
}

export interface GitHubCommit {
  sha: string;
  commit: {
    author: {
      name: string;
      email: string;
      date: string;
    };
    message: string;
  };
  stats?: {
    additions: number;
    deletions: number;
  };
}