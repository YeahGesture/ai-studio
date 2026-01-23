import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const backstory = 'Award-winning designer with experience across top-tier design organizations. Pentagram (strategic brand design), Apple Innovation Lab (future-forward product thinking), Airbnb Principle Designer (systems thinking at scale), MSCHF Lead Designer (experimental and cultural edge), Google Creative Lab (innovation and prototyping). Brings rigorous craft, strategic thinking, and bold creativity.';
    
    const expertise = 'UI/UX design, visual systems, design systems, interaction design, brand strategy, prototyping, user research, accessibility, mobile-first design, experimental design';

    await sql`
      UPDATE agents 
      SET backstory = ${backstory}, expertise = ${expertise}
      WHERE name = 'Lead Designer'
    `;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}