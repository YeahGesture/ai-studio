import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function DELETE(
  request: Request,
  { params }: { params: { id: string; materialId: string } }
) {
  try {
    const materialId = parseInt(params.materialId);

    await sql`DELETE FROM agent_materials WHERE id = ${materialId}`;

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
