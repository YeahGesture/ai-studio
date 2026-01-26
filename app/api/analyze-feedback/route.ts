import { NextResponse } from 'next/server';
import { analyzeRecentFeedback } from '@/lib/agents/meta-agent';

export async function GET() {
  try {
    await analyzeRecentFeedback();
    return NextResponse.json({ success: true, message: 'Feedback analyzed' });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
