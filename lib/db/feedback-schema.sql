-- Feedback from PR reviews
CREATE TABLE IF NOT EXISTS pr_feedback (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id),
  pr_url TEXT NOT NULL,
  pr_number INTEGER,
  status TEXT NOT NULL, -- 'approved', 'changes_requested', 'commented', 'merged', 'closed'
  feedback_summary TEXT, -- Main takeaway from the feedback
  detailed_feedback TEXT, -- Full feedback text
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Agent learning from feedback
CREATE TABLE IF NOT EXISTS agent_learnings (
  id SERIAL PRIMARY KEY,
  agent_id INTEGER REFERENCES agents(id),
  learning_type TEXT NOT NULL, -- 'preference', 'pattern', 'correction', 'success'
  context TEXT NOT NULL, -- What was the situation
  lesson TEXT NOT NULL, -- What was learned
  confidence DECIMAL DEFAULT 1.0, -- How confident (increases with repetition)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_reinforced TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast lookup
CREATE INDEX IF NOT EXISTS idx_agent_learnings_agent ON agent_learnings(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_learnings_type ON agent_learnings(learning_type);
CREATE INDEX IF NOT EXISTS idx_pr_feedback_project ON pr_feedback(project_id);
