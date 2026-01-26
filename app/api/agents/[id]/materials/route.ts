import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const agentId = parseInt(params.id);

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
  { params }: { params: { id: string } }
) {
  try {
    const { title, content, material_type } = await request.json();
    const agentId = parseInt(params.id);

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
