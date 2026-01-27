/**
 * Cost Control System
 * Prevents burning through API credits
 */

import { sql } from '@vercel/postgres';

// Pricing per million tokens (Claude Sonnet 4)
const PRICING = {
  input: 3.0,  // $3 per million input tokens
  output: 15.0, // $15 per million output tokens
};

// Usage limits - Conservative for personal use
const LIMITS = {
  hourlyTokens: 50_000,   // 50k tokens per hour (~$0.75 max)
  dailyTokens: 500_000,   // 500k tokens per day (~$7.50 max)
  dailyCost: 5.0,         // $5 per day hard limit
  perRequestTokens: 10_000, // 10k tokens per request (~$0.15 max)
};

interface UsageCheck {
  allowed: boolean;
  reason?: string;
  currentHourlyUsage?: number;
  currentDailyCost?: number;
  estimatedCost?: number;
}

/**
 * Check if request is within cost limits
 */
export async function checkCostLimits(
  estimatedInputTokens: number = 4000,
  estimatedOutputTokens: number = 4000
): Promise<UsageCheck> {
  try {
    const now = new Date();
    const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Calculate estimated cost for this request
    const estimatedCost =
      (estimatedInputTokens / 1_000_000) * PRICING.input +
      (estimatedOutputTokens / 1_000_000) * PRICING.output;

    // Check per-request token limit
    const totalEstimatedTokens = estimatedInputTokens + estimatedOutputTokens;
    if (totalEstimatedTokens > LIMITS.perRequestTokens) {
      return {
        allowed: false,
        reason: `Request too large: ${totalEstimatedTokens.toLocaleString()} tokens (limit: ${LIMITS.perRequestTokens.toLocaleString()})`,
        estimatedCost,
      };
    }

    // Get hourly usage
    const hourlyUsage = await sql`
      SELECT
        COALESCE(SUM(input_tokens + output_tokens), 0) as total_tokens
      FROM api_usage
      WHERE created_at > ${hourAgo.toISOString()}
    `;

    const currentHourlyTokens = parseInt(
      hourlyUsage.rows[0]?.total_tokens || '0'
    );

    if (currentHourlyTokens + totalEstimatedTokens > LIMITS.hourlyTokens) {
      return {
        allowed: false,
        reason: `Hourly limit reached: ${currentHourlyTokens.toLocaleString()}/${LIMITS.hourlyTokens.toLocaleString()} tokens used`,
        currentHourlyUsage: currentHourlyTokens,
        estimatedCost,
      };
    }

    // Get daily usage
    const dailyUsage = await sql`
      SELECT
        COALESCE(SUM(input_tokens + output_tokens), 0) as total_tokens,
        COALESCE(SUM(estimated_cost), 0) as total_cost
      FROM api_usage
      WHERE created_at > ${dayAgo.toISOString()}
    `;

    const currentDailyTokens = parseInt(
      dailyUsage.rows[0]?.total_tokens || '0'
    );
    const currentDailyCost = parseFloat(
      dailyUsage.rows[0]?.total_cost || '0'
    );

    if (currentDailyTokens + totalEstimatedTokens > LIMITS.dailyTokens) {
      return {
        allowed: false,
        reason: `Daily token limit reached: ${currentDailyTokens.toLocaleString()}/${LIMITS.dailyTokens.toLocaleString()} tokens used`,
        currentDailyCost,
        estimatedCost,
      };
    }

    if (currentDailyCost + estimatedCost > LIMITS.dailyCost) {
      return {
        allowed: false,
        reason: `Daily cost limit reached: $${currentDailyCost.toFixed(2)}/$${LIMITS.dailyCost.toFixed(2)} spent`,
        currentDailyCost,
        estimatedCost,
      };
    }

    // All checks passed
    return {
      allowed: true,
      currentHourlyUsage: currentHourlyTokens,
      currentDailyCost,
      estimatedCost,
    };
  } catch (error) {
    console.error('Cost check error:', error);
    // Fail open - allow request but log warning
    console.warn('⚠️ Cost check failed, allowing request');
    return { allowed: true };
  }
}

/**
 * Log API usage for tracking
 */
export async function logUsage(
  projectId: number | null,
  agentId: number | null,
  model: string,
  inputTokens: number,
  outputTokens: number
): Promise<void> {
  try {
    const cost =
      (inputTokens / 1_000_000) * PRICING.input +
      (outputTokens / 1_000_000) * PRICING.output;

    await sql`
      INSERT INTO api_usage (project_id, agent_id, model, input_tokens, output_tokens, estimated_cost)
      VALUES (${projectId}, ${agentId}, ${model}, ${inputTokens}, ${outputTokens}, ${cost})
    `;

    // Log warning if getting expensive
    if (cost > 1.0) {
      console.warn(`💰 Expensive request: $${cost.toFixed(4)} (${inputTokens + outputTokens} tokens)`);
    }
  } catch (error) {
    console.error('Usage logging error:', error);
    // Don't fail the request if logging fails
  }
}

/**
 * Get current usage statistics
 */
export async function getUsageStats(): Promise<{
  hourly: { tokens: number; cost: number };
  daily: { tokens: number; cost: number };
  limits: typeof LIMITS;
}> {
  const now = new Date();
  const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const hourlyStats = await sql`
    SELECT
      COALESCE(SUM(input_tokens + output_tokens), 0) as total_tokens,
      COALESCE(SUM(estimated_cost), 0) as total_cost
    FROM api_usage
    WHERE created_at > ${hourAgo.toISOString()}
  `;

  const dailyStats = await sql`
    SELECT
      COALESCE(SUM(input_tokens + output_tokens), 0) as total_tokens,
      COALESCE(SUM(estimated_cost), 0) as total_cost
    FROM api_usage
    WHERE created_at > ${dayAgo.toISOString()}
  `;

  return {
    hourly: {
      tokens: parseInt(hourlyStats.rows[0]?.total_tokens || '0'),
      cost: parseFloat(hourlyStats.rows[0]?.total_cost || '0'),
    },
    daily: {
      tokens: parseInt(dailyStats.rows[0]?.total_tokens || '0'),
      cost: parseFloat(dailyStats.rows[0]?.total_cost || '0'),
    },
    limits: LIMITS,
  };
}

/**
 * Estimate tokens for a message (rough approximation)
 */
export function estimateTokens(text: string): number {
  // Rough estimate: 1 token ≈ 4 characters
  return Math.ceil(text.length / 4);
}

/**
 * Check if approaching limits (for warnings)
 */
export async function getUsageWarnings(): Promise<string[]> {
  const stats = await getUsageStats();
  const warnings: string[] = [];

  // Hourly warnings
  const hourlyPercent = (stats.hourly.tokens / LIMITS.hourlyTokens) * 100;
  if (hourlyPercent > 80) {
    warnings.push(
      `⚠️ Hourly usage at ${hourlyPercent.toFixed(0)}% (${stats.hourly.tokens.toLocaleString()}/${LIMITS.hourlyTokens.toLocaleString()} tokens)`
    );
  }

  // Daily warnings
  const dailyTokenPercent = (stats.daily.tokens / LIMITS.dailyTokens) * 100;
  if (dailyTokenPercent > 80) {
    warnings.push(
      `⚠️ Daily token usage at ${dailyTokenPercent.toFixed(0)}% (${stats.daily.tokens.toLocaleString()}/${LIMITS.dailyTokens.toLocaleString()} tokens)`
    );
  }

  const dailyCostPercent = (stats.daily.cost / LIMITS.dailyCost) * 100;
  if (dailyCostPercent > 80) {
    warnings.push(
      `⚠️ Daily cost at ${dailyCostPercent.toFixed(0)}% ($${stats.daily.cost.toFixed(2)}/$${LIMITS.dailyCost.toFixed(2)})`
    );
  }

  return warnings;
}
