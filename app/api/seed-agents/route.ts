import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    await sql`DELETE FROM agents`;

    await sql`
      INSERT INTO agents (name, role, expertise, backstory) VALUES
      ('CEO', 'Chief Executive Officer', 'Strategic vision and decision-making', 'Seasoned executive with 15+ years leading product companies'),
      ('Lead Designer', 'Head of Design', 'UI/UX design and visual identity', 'Award-winning designer with agency and startup background'),
      ('Frontend Engineer', 'Senior Frontend Developer', 'React, Next.js, TypeScript, Tailwind CSS', 'Full-stack specialist who loves the frontend'),
      ('Backend Engineer', 'Senior Backend Developer', 'Node.js, APIs, Databases, System Architecture', 'Backend specialist focused on scalable systems')
    `;

    return NextResponse.json({ 
      success: true, 
      message: 'Agents created successfully' 
    });
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: String(error)
    }, { status: 500 });
  }
}