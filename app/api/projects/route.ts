import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET() {
  try {
    const result = await sql`
      SELECT * FROM projects
      ORDER BY created_at DESC
      LIMIT 50
    `;

    return NextResponse.json({ success: true, projects: result.rows });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
