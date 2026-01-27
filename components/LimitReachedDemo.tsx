'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LimitReachedDialog } from './LimitReachedDialog';
import { LimitReachedBanner } from './LimitReachedBanner';
import { LimitStatusIndicator } from './LimitStatusIndicator';

export function LimitReachedDemo() {
  const [showDialog, setShowDialog] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  // Sample limit data
  const tokenLimit = {
    type: 'tokens' as const,
    current: 95000,
    limit: 100000,
    resetTime: 'Today 6:00 PM',
    resetIn: 3600 // 1 hour
  };

  const costLimit = {
    type: 'cost' as const,
    current: 14.85,
    limit: 15.00,
    resetTime: 'Tomorrow 12:00 AM',
    resetIn: 7200 // 2 hours
  };

  const requestLimit = {
    type: 'requests' as const,
    current: 1000,
    limit: 1000,
    resetTime: 'Today 3:00 PM',
    resetIn: 300 // 5 minutes
  };

  const warningLimit = {
    type: 'tokens' as const,
    current: 85000,
    limit: 100000,
    resetTime: 'Today 6:00 PM'
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold text-[#E0E0E0] terminal-glow">
            🚨 Limit Reached UI Components
          </h1>
          <p className="text-[#B0B0B0] max-w-2xl mx-auto">
            Comprehensive UI components for handling various types of usage limits in the AI Studio application.
            These components maintain the terminal aesthetic while providing clear user feedback.
          </p>
        </div>

        {/* Status Indicators */}
        <Card className="bg-[#1A1A1A] border-[#2A2A2A]">
          <CardHeader>
            <CardTitle className="text-[#E0E0E0] flex items-center gap-2">
              📊 Status Indicators
            </CardTitle>
            <CardDescription className="text-[#B0B0B0]">
              Compact indicators showing current usage status with hover details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <LimitStatusIndicator limitInfo={warningLimit} />
              <LimitStatusIndicator limitInfo={tokenLimit} />
              <LimitStatusIndicator limitInfo={costLimit} />
              <LimitStatusIndicator limitInfo={requestLimit} />
            </div>
            <p className="text-xs text-[#808080]">
              Hover over indicators to see detailed information
            </p>
          </CardContent>
        </Card>

        {/* Banner Alerts */}
        <Card className="bg-[#1A1A1A] border-[#2A2A2A]">
          <CardHeader>
            <CardTitle className="text-[#E0E0E0] flex items-center gap-2">
              🚨 Banner Alerts
            </CardTitle>
            <CardDescription className="text-[#B0B0B0]">
              Inline banners for warning and error states
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {showBanner && (
              <>
                <LimitReachedBanner
                  limitInfo={warningLimit}
                  variant="warning"
                  message="You're approaching your token limit. Consider upgrading to avoid service interruption."
                  onUpgrade={() => console.log('Upgrade clicked')}
                  onDismiss={() => setShowBanner(false)}
                />
                <LimitReachedBanner
                  limitInfo={requestLimit}
                  message="API request limit exceeded. Please wait for the limit to reset or upgrade your plan for higher limits."
                  onUpgrade={() => console.log('Upgrade clicked')}
                />
              </>
            )}
            {!showBanner && (
              <Button
                onClick={() => setShowBanner(true)}
                variant="outline"
                className="border-[#2A2A2A] text-[#E0E0E0]"
              >
                Show Banners Again
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Dialog Modal */}
        <Card className="bg-[#1A1A1A] border-[#2A2A2A]">
          <CardHeader>
            <CardTitle className="text-[#E0E0E0] flex items-center gap-2">
              🎭 Modal Dialog
            </CardTitle>
            <CardDescription className="text-[#B0B0B0]">
              Full-screen modal for critical limit notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => setShowDialog(true)}
              className="bg-gradient-to-r from-[#FF0040] to-[#FFB000] text-white font-bold hover:opacity-90"
            >
              Show Limit Reached Dialog
            </Button>
          </CardContent>
        </Card>

        {/* Usage Examples */}
        <Card className="bg-[#1A1A1A] border-[#2A2A2A]">
          <CardHeader>
            <CardTitle className="text-[#E0E0E0] flex items-center gap-2">
              💡 Usage Examples
            </CardTitle>
            <CardDescription className="text-[#B0B0B0]">
              Common scenarios where these components would be used
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <h4 className="font-bold text-[#00FF41]">Token Limits</h4>
                <p className="text-[#B0B0B0]">
                  • API token usage per hour/day<br/>
                  • Chat message token consumption<br/>
                  • Code generation token limits
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-[#00D4FF]">Cost Limits</h4>
                <p className="text-[#B0B0B0]">
                  • Daily spending limits<br/>
                  • Monthly budget caps<br/>
                  • Per-project cost tracking
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-[#FFB000]">Request Limits</h4>
                <p className="text-[#B0B0B0]">
                  • API calls per minute<br/>
                  • Concurrent request limits<br/>
                  • Rate limiting enforcement
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-[#FF0040]">Time Limits</h4>
                <p className="text-[#B0B0B0]">
                  • Session duration limits<br/>
                  • Processing timeouts<br/>
                  • Scheduled maintenance windows
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Integration Guide */}
        <Card className="bg-[#1A1A1A] border-[#2A2A2A]">
          <CardHeader>
            <CardTitle className="text-[#E0E0E0] flex items-center gap-2">
              🔧 Integration Guide
            </CardTitle>
            <CardDescription className="text-[#B0B0B0]">
              How to integrate these components into your application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg p-4 font-mono text-sm">
              <div className="text-[#808080] mb-2">// Example usage</div>
              <div className="text-[#00FF41]">import</div>
              <div className="text-[#E0E0E0]"> {`{ LimitReachedDialog, LimitReachedBanner, LimitStatusIndicator }`} </div>
              <div className="text-[#00FF41]">from</div>
              <div className="text-[#00D4FF]"> './components/LimitReached'</div>
              <div className="text-[#E0E0E0]">;</div>
              <br/>
              <div className="text-[#808080]">// In your component</div>
              <div className="text-[#FFB000]">&lt;LimitStatusIndicator</div>
              <div className="text-[#E0E0E0]">  limitInfo={`{type: 'tokens', current: 95000, limit: 100000}`}</div>
              <div className="text-[#FFB000]">/&gt;</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dialog */}
      <LimitReachedDialog
        isOpen={showDialog}
        onClose={() => setShowDialog(false)}
        limitInfo={requestLimit}
        title="API Request Limit Exceeded"
        message="You've reached your hourly API request limit. Please wait for the limit to reset or upgrade your plan for higher limits."
        onUpgrade={() => {
          console.log('Upgrade clicked');
          setShowDialog(false);
        }}
        onRetry={() => {
          console.log('Retry clicked');
          setShowDialog(false);
        }}
        showUpgrade={true}
      />
    </div>
  );
}