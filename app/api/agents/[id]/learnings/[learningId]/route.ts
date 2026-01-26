import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; learningId: string }> }
) {
  try {
    const { learningId: learningIdStr } = await params;
    const learningId = parseInt(learningIdStr);

    await sql`DELETE FROM agent_learnings WHERE id = ${learningId}`;

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
