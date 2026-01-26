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
      SELECT * FROM agent_materials
      WHERE agent_id = ${agentId}
      ORDER BY uploaded_at DESC
    `;

    return NextResponse.json({ success: true, materials: result.rows });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { title, content, material_type } = await request.json();
    const { id } = await params;
    const agentId = parseInt(id);

    await sql`
      INSERT INTO agent_materials (agent_id, title, content, material_type)
      VALUES (${agentId}, ${title}, ${content}, ${material_type})
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
