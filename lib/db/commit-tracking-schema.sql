-- Commit Tracking Schema Extension

-- Repositories table: tracks repositories being monitored
CREATE TABLE IF NOT EXISTS repositories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  owner VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) UNIQUE NOT NULL, -- owner/repo
  default_branch VARCHAR(100) DEFAULT 'main',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Commits table: tracks all commits in monitored repositories
CREATE TABLE IF NOT EXISTS commits (
  id SERIAL PRIMARY KEY,
  repository_id INTEGER REFERENCES repositories(id),
  sha VARCHAR(40) UNIQUE NOT NULL,
  author_name VARCHAR(255),
  author_email VARCHAR(255),
  message TEXT,
  committed_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Commit reminders: tracks when users/agents should be reminded to commit
CREATE TABLE IF NOT EXISTS commit_reminders (
  id SERIAL PRIMARY KEY,
  repository_id INTEGER REFERENCES repositories(id),
  agent_id INTEGER REFERENCES agents(id), -- NULL if for user
  project_id INTEGER REFERENCES projects(id),
  last_commit_sha VARCHAR(40),
  last_commit_at TIMESTAMP,
  reminder_threshold_hours INTEGER DEFAULT 24, -- Hours without commit before reminder
  last_reminder_sent_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Commit statistics: aggregate stats for repositories
CREATE TABLE IF NOT EXISTS commit_stats (
  id SERIAL PRIMARY KEY,
  repository_id INTEGER REFERENCES repositories(id),
  date DATE NOT NULL,
  commit_count INTEGER DEFAULT 0,
  unique_authors INTEGER DEFAULT 0,
  lines_added INTEGER DEFAULT 0,
  lines_removed INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(repository_id, date)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_commits_repository ON commits(repository_id);
CREATE INDEX IF NOT EXISTS idx_commits_author ON commits(author_email);
CREATE INDEX IF NOT EXISTS idx_commits_date ON commits(committed_at);
CREATE INDEX IF NOT EXISTS idx_commit_reminders_repository ON commit_reminders(repository_id);
CREATE INDEX IF NOT EXISTS idx_commit_reminders_active ON commit_reminders(is_active);
CREATE INDEX IF NOT EXISTS idx_commit_stats_repository_date ON commit_stats(repository_id, date);