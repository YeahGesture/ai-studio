import { NextResponse } from 'next/server';
import { getUsageStats, getUsageWarnings } from '@/lib/cost-control';

export async function GET() {
  try {
    const stats = await getUsageStats();
    const warnings = await getUsageWarnings();

    return NextResponse.json({
      success: true,
      stats,
      warnings,
    });
  } catch (error) {
    console.error('Usage stats error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
