import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const agentId = parseInt(id);

    const result = await sql`
      SELECT * FROM agent_learnings
      WHERE agent_id = ${agentId}
      ORDER BY confidence DESC, created_at DESC
      LIMIT 50
    `;

    return NextResponse.json({ success: true, learnings: result.rows });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
