import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    hasPostgresUrl: !!process.env.POSTGRES_URL,
    hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
  });
}