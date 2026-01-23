import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { agentName, backstory, expertise } = await request.json();

    await sql`
      UPDATE agents 
      SET 
        backstory = ${backstory},
        expertise = ${expertise || expertise}
      WHERE name = ${agentName}
    `;

    return NextResponse.json({ 
      success: true, 
      message: `${agentName} updated!` 
    });
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: String(error) 
    }, { status: 500 });
  }
}