import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Create agents table
    await sql`
      CREATE TABLE IF NOT EXISTS agents (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(100) NOT NULL,
        expertise TEXT NOT NULL,
        backstory TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create projects table
    await sql`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'active',
        priority VARCHAR(20) DEFAULT 'medium',
        mode VARCHAR(50) DEFAULT 'guided',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create agent_memories table
    await sql`
      CREATE TABLE IF NOT EXISTS agent_memories (
        id SERIAL PRIMARY KEY,
        agent_id INTEGER REFERENCES agents(id),
        project_id INTEGER REFERENCES projects(id),
        memory_type VARCHAR(50),
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create conversations table
    await sql`
      CREATE TABLE IF NOT EXISTS conversations (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id),
        from_agent_id INTEGER REFERENCES agents(id),
        to_agent_id INTEGER REFERENCES agents(id),
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create decisions table
    await sql`
      CREATE TABLE IF NOT EXISTS decisions (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id),
        agent_id INTEGER REFERENCES agents(id),
        decision_type VARCHAR(20),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        resolved_at TIMESTAMP
      )
    `;

    // Create tasks table
    await sql`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id),
        assigned_to_agent_id INTEGER REFERENCES agents(id),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(20) DEFAULT 'pending',
        priority VARCHAR(20) DEFAULT 'medium',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP
      )
    `;

    // Create indexes
    await sql`CREATE INDEX IF NOT EXISTS idx_agent_memories_agent ON agent_memories(agent_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_agent_memories_project ON agent_memories(project_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_conversations_project ON conversations(project_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_decisions_project ON decisions(project_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_tasks_agent ON tasks(assigned_to_agent_id)`;

    return NextResponse.json({ 
      success: true, 
      message: '✅ Database schema created successfully!' 
    });
  } catch (error) {
    console.error('Database setup error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error 
    }, { status: 500 });
  }
}