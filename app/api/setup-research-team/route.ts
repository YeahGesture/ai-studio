import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function POST() {
  try {
    // Add Research Lead
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Research Lead',
        'Head of Research',
        'Research coordination, strategic analysis, insight synthesis',
        'Experienced research director who coordinates research efforts and synthesizes findings into actionable insights'
      )
      ON CONFLICT DO NOTHING
    `;

    // Add Data Analyst
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Data Analyst',
        'Quantitative Researcher',
        'Data analysis, market metrics, statistical modeling',
        'Data scientist focused on analyzing market data and identifying quantitative trends'
      )
      ON CONFLICT DO NOTHING
    `;

    // Add Market Researcher
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Market Researcher',
        'Market Trends Analyst',
        'Market trends, competitive analysis, consumer behavior',
        'Market analyst specialized in studying industry trends and competitive landscapes'
      )
      ON CONFLICT DO NOTHING
    `;

    // Get all agents to return
    const result = await sql`SELECT * FROM agents ORDER BY id`;

    return NextResponse.json({
      success: true,
      message: 'Research team created successfully',
      agents: result.rows,
    });
  } catch (error) {
    console.error('Setup research team error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
