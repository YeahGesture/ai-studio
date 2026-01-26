import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET() {
  try {
    // Create agent_materials table
    await sql`
      CREATE TABLE IF NOT EXISTS agent_materials (
        id SERIAL PRIMARY KEY,
        agent_id INTEGER REFERENCES agents(id),
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        material_type TEXT,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create api_usage table
    await sql`
      CREATE TABLE IF NOT EXISTS api_usage (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id),
        agent_id INTEGER REFERENCES agents(id),
        model TEXT,
        input_tokens INTEGER,
        output_tokens INTEGER,
        estimated_cost DECIMAL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    return NextResponse.json({
      success: true,
      message: 'Dashboard tables created successfully',
    });
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
}
