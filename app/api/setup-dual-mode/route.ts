import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function POST() {
  try {
    // Add operation_mode column to projects table
    await sql`
      ALTER TABLE projects
      ADD COLUMN IF NOT EXISTS operation_mode VARCHAR(20) DEFAULT 'manual'
    `;

    // Create agent_activities table
    await sql`
      CREATE TABLE IF NOT EXISTS agent_activities (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id),
        agent_id INTEGER REFERENCES agents(id),
        activity_type VARCHAR(50),
        details TEXT,
        file_path VARCHAR(500),
        status VARCHAR(20) DEFAULT 'completed',
        metadata JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create pending_approvals table
    await sql`
      CREATE TABLE IF NOT EXISTS pending_approvals (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id),
        agent_id INTEGER REFERENCES agents(id),
        approval_type VARCHAR(50),
        file_changes JSONB,
        git_branch VARCHAR(200),
        commit_message TEXT,
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        resolved_at TIMESTAMP
      )
    `;

    // Create deployments table
    await sql`
      CREATE TABLE IF NOT EXISTS deployments (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id),
        agent_id INTEGER REFERENCES agents(id),
        vercel_deployment_id VARCHAR(200),
        deployment_url VARCHAR(500),
        git_branch VARCHAR(200),
        status VARCHAR(50),
        build_logs TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP
      )
    `;

    // Create indexes
    await sql`
      CREATE INDEX IF NOT EXISTS idx_activities_project
      ON agent_activities(project_id, created_at DESC)
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_approvals_project
      ON pending_approvals(project_id, status)
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_deployments_project
      ON deployments(project_id, created_at DESC)
    `;

    return NextResponse.json({
      success: true,
      message: 'Dual-mode database schema created successfully',
    });
  } catch (error) {
    console.error('Setup dual-mode error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
