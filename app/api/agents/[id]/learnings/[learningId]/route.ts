import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function DELETE(
  request: Request,
  { params }: { params: { id: string; learningId: string } }
) {
  try {
    const learningId = parseInt(params.learningId);

    await sql`DELETE FROM agent_learnings WHERE id = ${learningId}`;

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
