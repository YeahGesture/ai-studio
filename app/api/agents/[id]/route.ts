import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { expertise, backstory } = await request.json();
    const agentId = parseInt(params.id);

    await sql`
      UPDATE agents
      SET expertise = ${expertise}, backstory = ${backstory}
      WHERE id = ${agentId}
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
