import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { readFileSync } from 'fs';
import { join } from 'path';

export async function GET() {
  try {
    // Read the SQL schema file
    const schemaPath = join(process.cwd(), 'lib', 'db', 'feedback-schema.sql');
    const schema = readFileSync(schemaPath, 'utf-8');

    // Split by semicolons and execute each statement
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const statement of statements) {
      await sql.query(statement);
    }

    return NextResponse.json({
      success: true,
      message: 'Feedback and learning tables created successfully',
      tables: ['pr_feedback', 'agent_learnings'],
      indexes: [
        'idx_agent_learnings_agent',
        'idx_agent_learnings_type',
        'idx_pr_feedback_project'
      ]
    });
  } catch (error) {
    console.error('Setup feedback tables error:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error)
      },
      { status: 500 }
    );
  }
}
