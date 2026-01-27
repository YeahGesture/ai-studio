import { NextRequest, NextResponse } from 'next/server';

// This would typically connect to your database or external service
// For demo purposes, we'll simulate different limit scenarios

interface LimitInfo {
  type: 'tokens' | 'cost' | 'requests' | 'time';
  current: number;
  limit: number;
  resetTime?: string;
  resetIn?: number;
}

interface LimitsResponse {
  success: boolean;
  limits: LimitInfo[];
  warnings: string[];
  blocked: boolean;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const searchParams = request.nextUrl.searchParams;
    const scenario = searchParams.get('scenario') || 'normal';

    // Simulate different scenarios
    let limits: LimitInfo[] = [];
    let warnings: string[] = [];
    let blocked = false;

    const now = new Date();
    const resetTime = new Date(now);
    resetTime.setHours(resetTime.getHours() + 1);
    const resetTimeString = resetTime.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
    
    const resetIn = Math.floor((resetTime.getTime() - now.getTime()) / 1000);

    switch (scenario) {
      case 'warning':
        limits = [
          {
            type: 'tokens',
            current: 85000,
            limit: 100000,
            resetTime: `Today ${resetTimeString}`,
            resetIn
          },
          {
            type: 'cost',
            current: 12.50,
            limit: 15.00,
            resetTime: 'Tomorrow 12:00 AM',
            resetIn: resetIn + 3600
          }
        ];
        warnings = [
          'Token usage is at 85% - consider monitoring closely',
          'Daily cost approaching limit'
        ];
        break;

      case 'danger':
        limits = [
          {
            type: 'tokens',
            current: 97000,
            limit: 100000,
            resetTime: `Today ${resetTimeString}`,
            resetIn
          },
          {
            type: 'requests',
            current: 950,
            limit: 1000,
            resetTime: `Today ${resetTimeString}`,
            resetIn
          }
        ];
        warnings = [
          'Token usage is at 97% - upgrade recommended',
          'Request limit nearly reached'
        ];
        break;

      case 'blocked':
        limits = [
          {
            type: 'requests',
            current: 1000,
            limit: 1000,
            resetTime: `Today ${resetTimeString}`,
            resetIn
          },
          {
            type: 'cost',
            current: 15.00,
            limit: 15.00,
            resetTime: 'Tomorrow 12:00 AM',
            resetIn: resetIn + 7200
          }
        ];
        warnings = [
          'Request limit reached - service temporarily throttled',
          'Daily cost limit reached'
        ];
        blocked = true;
        break;

      case 'multiple':
        limits = [
          {
            type: 'tokens',
            current: 95000,
            limit: 100000,
            resetTime: `Today ${resetTimeString}`,
            resetIn
          },
          {
            type: 'cost',
            current: 14.85,
            limit: 15.00,
            resetTime: 'Tomorrow 12:00 AM',
            resetIn: resetIn + 3600
          },
          {
            type: 'requests',
            current: 950,
            limit: 1000,
            resetTime: `Today ${resetTimeString}`,
            resetIn
          }
        ];
        warnings = [
          'Multiple limits approaching threshold',
          'Consider upgrading your plan'
        ];
        break;

      default: // normal
        limits = [
          {
            type: 'tokens',
            current: 25000,
            limit: 100000,
            resetTime: `Today ${resetTimeString}`,
            resetIn
          },
          {
            type: 'cost',
            current: 3.75,
            limit: 15.00,
            resetTime: 'Tomorrow 12:00 AM',
            resetIn: resetIn + 7200
          },
          {
            type: 'requests',
            current: 150,
            limit: 1000,
            resetTime: `Today ${resetTimeString}`,
            resetIn
          }
        ];
        break;
    }

    const response: LimitsResponse = {
      success: true,
      limits,
      warnings,
      blocked
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching limits:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch limits',
        limits: [],
        warnings: [],
        blocked: false
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { type, amount, action } = body;

    // This would typically update usage in your database
    // For demo purposes, we'll just return a success response
    
    if (action === 'increment' && type && amount) {
      // Simulate incrementing usage
      console.log(`Incrementing ${type} usage by ${amount}`);
    }

    if (action === 'reset' && type) {
      // Simulate resetting usage
      console.log(`Resetting ${type} usage`);
    }

    return NextResponse.json({ 
      success: true,
      message: `${action} completed for ${type}`
    });

  } catch (error) {
    console.error('Error updating limits:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to update limits'
      },
      { status: 500 }
    );
  }
}