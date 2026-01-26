import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET() {
  try {
    // Delete duplicate agents (keep only 1-3)
    await sql`DELETE FROM agents WHERE id > 3`;

    // Add Backend Engineer
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Backend Engineer',
        'Senior Backend Developer',
        'Node.js, PostgreSQL, API design, system architecture, database optimization',
        'Full-stack engineer specializing in scalable backend systems and API development'
      )
      ON CONFLICT DO NOTHING
    `;

    return NextResponse.json({
      success: true,
      message: 'Agents fixed: removed duplicates and added Backend Engineer',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
