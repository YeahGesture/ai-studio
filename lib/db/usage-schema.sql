-- Usage tracking and limits schema

-- API usage tracking table
CREATE TABLE IF NOT EXISTS api_usage (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id),
  agent_id INTEGER REFERENCES agents(id),
  model VARCHAR(100) NOT NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  estimated_cost DECIMAL(10,4) NOT NULL DEFAULT 0,
  endpoint VARCHAR(255), -- Which API endpoint was called
  request_duration_ms INTEGER, -- How long the request took
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User limits and quotas
CREATE TABLE IF NOT EXISTS user_limits (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL UNIQUE, -- Would be user identifier from auth
  plan_type VARCHAR(50) DEFAULT 'free', -- free, pro, enterprise
  
  -- Token limits
  hourly_token_limit INTEGER DEFAULT 50000,
  daily_token_limit INTEGER DEFAULT 500000,
  monthly_token_limit INTEGER DEFAULT 10000000,
  
  -- Cost limits
  daily_cost_limit DECIMAL(10,2) DEFAULT 5.00,
  monthly_cost_limit DECIMAL(10,2) DEFAULT 100.00,
  
  -- Request limits
  hourly_request_limit INTEGER DEFAULT 100,
  daily_request_limit INTEGER DEFAULT 1000,
  monthly_request_limit INTEGER DEFAULT 30000,
  
  -- Rate limiting
  requests_per_minute INTEGER DEFAULT 20,
  requests_per_second INTEGER DEFAULT 5,
  
  -- Special limits
  max_tokens_per_request INTEGER DEFAULT 10000,
  max_concurrent_requests INTEGER DEFAULT 3,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rate limiting tracking (short-term storage)
CREATE TABLE IF NOT EXISTS rate_limit_tracking (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  endpoint VARCHAR(255) NOT NULL,
  window_start TIMESTAMP NOT NULL,
  window_type VARCHAR(20) NOT NULL, -- 'second', 'minute', 'hour', 'day'
  request_count INTEGER DEFAULT 1,
  token_count INTEGER DEFAULT 0,
  cost_amount DECIMAL(10,4) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Usage violations and warnings log
CREATE TABLE IF NOT EXISTS usage_violations (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  violation_type VARCHAR(50) NOT NULL, -- 'rate_limit', 'token_limit', 'cost_limit'
  severity VARCHAR(20) NOT NULL, -- 'warning', 'blocked', 'suspended'
  limit_type VARCHAR(50) NOT NULL, -- 'hourly_tokens', 'daily_cost', etc.
  current_value INTEGER,
  limit_value INTEGER,
  endpoint VARCHAR(255),
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Plan features and limits
CREATE TABLE IF NOT EXISTS plan_features (
  id SERIAL PRIMARY KEY,
  plan_type VARCHAR(50) NOT NULL,
  feature_name VARCHAR(100) NOT NULL,
  feature_value TEXT,
  is_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_api_usage_project ON api_usage(project_id);
CREATE INDEX IF NOT EXISTS idx_api_usage_agent ON api_usage(agent_id);
CREATE INDEX IF NOT EXISTS idx_api_usage_created ON api_usage(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_usage_model ON api_usage(model);

CREATE INDEX IF NOT EXISTS idx_rate_limit_user_window ON rate_limit_tracking(user_id, window_start, window_type);
CREATE INDEX IF NOT EXISTS idx_rate_limit_endpoint ON rate_limit_tracking(endpoint);
CREATE INDEX IF NOT EXISTS idx_rate_limit_created ON rate_limit_tracking(created_at);

CREATE INDEX IF NOT EXISTS idx_usage_violations_user ON usage_violations(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_violations_type ON usage_violations(violation_type);
CREATE INDEX IF NOT EXISTS idx_usage_violations_created ON usage_violations(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_plan_features_type ON plan_features(plan_type);

-- Insert default plan configurations
INSERT INTO plan_features (plan_type, feature_name, feature_value, is_enabled) VALUES
  -- Free plan
  ('free', 'hourly_token_limit', '50000', true),
  ('free', 'daily_token_limit', '500000', true),
  ('free', 'monthly_token_limit', '10000000', true),
  ('free', 'daily_cost_limit', '5.00', true),
  ('free', 'monthly_cost_limit', '100.00', true),
  ('free', 'hourly_request_limit', '100', true),
  ('free', 'daily_request_limit', '1000', true),
  ('free', 'requests_per_minute', '20', true),
  ('free', 'max_tokens_per_request', '10000', true),
  ('free', 'max_concurrent_requests', '3', true),
  
  -- Pro plan
  ('pro', 'hourly_token_limit', '500000', true),
  ('pro', 'daily_token_limit', '5000000', true),
  ('pro', 'monthly_token_limit', '100000000', true),
  ('pro', 'daily_cost_limit', '50.00', true),
  ('pro', 'monthly_cost_limit', '1000.00', true),
  ('pro', 'hourly_request_limit', '1000', true),
  ('pro', 'daily_request_limit', '10000', true),
  ('pro', 'requests_per_minute', '100', true),
  ('pro', 'max_tokens_per_request', '50000', true),
  ('pro', 'max_concurrent_requests', '10', true),
  
  -- Enterprise plan
  ('enterprise', 'hourly_token_limit', '2000000', true),
  ('enterprise', 'daily_token_limit', '20000000', true),
  ('enterprise', 'monthly_token_limit', '500000000', true),
  ('enterprise', 'daily_cost_limit', '200.00', true),
  ('enterprise', 'monthly_cost_limit', '5000.00', true),
  ('enterprise', 'hourly_request_limit', '5000', true),
  ('enterprise', 'daily_request_limit', '50000', true),
  ('enterprise', 'requests_per_minute', '500', true),
  ('enterprise', 'max_tokens_per_request', '100000', true),
  ('enterprise', 'max_concurrent_requests', '25', true)
ON CONFLICT DO NOTHING;

-- Insert default user limits for demo (would normally be created on user signup)
INSERT INTO user_limits (user_id, plan_type) VALUES
  ('demo_user', 'free')
ON CONFLICT (user_id) DO NOTHING;