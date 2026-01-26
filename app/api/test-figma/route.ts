import { NextResponse } from 'next/server';
import { getMe } from '@/lib/figma/client';

export async function GET() {
  try {
    const user = await getMe();

    return NextResponse.json({
      success: true,
      message: 'Figma API connection successful',
      user: {
        id: user.id,
        email: user.email,
        handle: user.handle,
      },
    });
  } catch (error) {
    console.error('Figma API test error:', error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
        message: 'Failed to connect to Figma API. Check your FIGMA_API_TOKEN.',
      },
      { status: 500 }
    );
  }
}
