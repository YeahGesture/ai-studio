'use client';

import { useState, useEffect } from 'react';

interface UsageStats {
  hourly: { tokens: number; cost: number };
  daily: { tokens: number; cost: number };
  limits: {
    hourlyTokens: number;
    dailyTokens: number;
    dailyCost: number;
  };
}

export function UsageBadge() {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, []);

  const loadStats = async () => {
    try {
      const res = await fetch('/api/usage-stats');
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setWarnings(data.warnings);
      }
    } catch (error) {
      console.error('Failed to load usage stats:', error);
    }
  };

  if (!stats) return null;

  const dailyCostPercent = (stats.daily.cost / stats.limits.dailyCost) * 100;
  const isWarning = dailyCostPercent > 80;
  const isDanger = dailyCostPercent > 95;

  return (
    <div className="relative">
      <button
        onClick={() => setShowDetails(!showDetails)}
        className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 transition-colors ${
          isDanger
            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
            : isWarning
            ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
            : 'bg-green-500/20 text-green-400 border border-green-500/30'
        }`}
      >
        <span>💰</span>
        <span>${stats.daily.cost.toFixed(2)}</span>
      </button>

      {showDetails && (
        <div className="absolute top-full right-0 mt-2 w-72 bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg shadow-xl z-50 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#E0E0E0]">Usage Stats</h3>
            <button
              onClick={() => setShowDetails(false)}
              className="text-[#808080] hover:text-[#E0E0E0]"
            >
              ✕
            </button>
          </div>

          {/* Daily Cost */}
          <div className="mb-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#808080]">Daily Cost</span>
              <span className="text-[#E0E0E0] font-mono">
                ${stats.daily.cost.toFixed(2)} / ${stats.limits.dailyCost}
              </span>
            </div>
            <div className="w-full bg-[#0A0A0A] rounded-full h-2 overflow-hidden">
              <div
                className={`h-full transition-all ${
                  isDanger
                    ? 'bg-red-500'
                    : isWarning
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(dailyCostPercent, 100)}%` }}
              />
            </div>
          </div>

          {/* Hourly Tokens */}
          <div className="mb-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#808080]">Hourly Tokens</span>
              <span className="text-[#E0E0E0] font-mono">
                {stats.hourly.tokens.toLocaleString()} /{' '}
                {stats.limits.hourlyTokens.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-[#0A0A0A] rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all"
                style={{
                  width: `${Math.min((stats.hourly.tokens / stats.limits.hourlyTokens) * 100, 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Daily Tokens */}
          <div className="mb-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#808080]">Daily Tokens</span>
              <span className="text-[#E0E0E0] font-mono">
                {stats.daily.tokens.toLocaleString()} /{' '}
                {stats.limits.dailyTokens.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-[#0A0A0A] rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-purple-500 transition-all"
                style={{
                  width: `${Math.min((stats.daily.tokens / stats.limits.dailyTokens) * 100, 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="border-t border-[#2A2A2A] pt-3 mt-3">
              {warnings.map((warning, i) => (
                <div key={i} className="text-xs text-yellow-400 mb-1">
                  {warning}
                </div>
              ))}
            </div>
          )}

          {/* Cost Breakdown */}
          <div className="border-t border-[#2A2A2A] pt-3 mt-3 text-xs text-[#808080]">
            <div className="flex justify-between mb-1">
              <span>Hourly Cost</span>
              <span className="text-[#E0E0E0] font-mono">
                ${stats.hourly.cost.toFixed(4)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Pricing</span>
              <span className="text-[#E0E0E0] font-mono">
                $3/$15 per 1M tokens
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
