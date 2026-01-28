/**
 * Model Router - Pick the right model for the job to save credits
 *
 * Models available (from cheapest to most expensive):
 * - claude-3-haiku-20240307: Fast, cheap. Good for simple tasks.
 * - claude-sonnet-4-20250514: Balanced. Good for most coding tasks.
 * - claude-opus-4-20250514: Best quality. For complex architecture decisions.
 *
 * Rough pricing (input/output per 1M tokens):
 * - Haiku: $0.25 / $1.25 (~20x cheaper than Sonnet)
 * - Sonnet: $3.00 / $15.00
 * - Opus: $15.00 / $75.00 (~5x more than Sonnet)
 */

export type ModelTier = 'haiku' | 'sonnet' | 'opus';

export interface ModelChoice {
  model: string;
  tier: ModelTier;
  reason: string;
}

const MODELS = {
  haiku: 'claude-3-haiku-20240307',
  sonnet: 'claude-sonnet-4-20250514',
  opus: 'claude-opus-4-20250514',
} as const;

/**
 * Task types and their ideal model tier
 */
const TASK_MODEL_MAP: Record<string, ModelTier> = {
  // Simple tasks -> Haiku (cheap)
  'list_files': 'haiku',
  'read_file': 'haiku',
  'format_code': 'haiku',
  'simple_edit': 'haiku',
  'summarize': 'haiku',
  'translate': 'haiku',

  // Medium tasks -> Sonnet (balanced)
  'write_component': 'sonnet',
  'write_api': 'sonnet',
  'debug': 'sonnet',
  'refactor': 'sonnet',
  'review': 'sonnet',
  'test': 'sonnet',

  // Complex tasks -> Opus (best)
  'architecture': 'opus',
  'security_audit': 'opus',
  'complex_refactor': 'opus',
  'design_system': 'opus',
  'optimization': 'opus',
};

/**
 * Agent roles and their default model tier
 */
const AGENT_MODEL_MAP: Record<string, ModelTier> = {
  // Analysts can use cheaper models - they're research/advisory
  'Cultural Analyst': 'haiku',
  'Financial Analyst': 'haiku',
  'Crypto Analyst': 'haiku',
  'Data Analyst': 'haiku',
  'Design Researcher': 'haiku',

  // Core team needs better models for code quality
  'CEO': 'sonnet',
  'Lead Designer': 'sonnet',
  'Frontend Engineer': 'sonnet',
  'Backend Engineer': 'sonnet',
  'Presentation Designer': 'sonnet',
};

/**
 * Keywords that indicate task complexity
 */
const COMPLEXITY_KEYWORDS = {
  simple: [
    'list', 'read', 'show', 'display', 'format', 'check', 'view',
    'summarize', 'explain', 'what is', 'how to'
  ],
  complex: [
    'architect', 'design system', 'refactor', 'optimize', 'security',
    'performance', 'scale', 'migrate', 'complex', 'entire', 'whole app'
  ],
};

/**
 * Analyze task complexity based on keywords
 */
function analyzeComplexity(task: string): 'simple' | 'medium' | 'complex' {
  const lower = task.toLowerCase();

  // Check for complex keywords first
  for (const keyword of COMPLEXITY_KEYWORDS.complex) {
    if (lower.includes(keyword)) {
      return 'complex';
    }
  }

  // Check for simple keywords
  for (const keyword of COMPLEXITY_KEYWORDS.simple) {
    if (lower.includes(keyword)) {
      return 'simple';
    }
  }

  return 'medium';
}

/**
 * Choose the right model based on agent, task, and context
 */
export function chooseModel(
  agentName: string,
  task: string,
  options?: {
    forceModel?: ModelTier;
    previousErrors?: number;
    isRetry?: boolean;
  }
): ModelChoice {
  // If forced, use that model
  if (options?.forceModel) {
    return {
      model: MODELS[options.forceModel],
      tier: options.forceModel,
      reason: `Forced to use ${options.forceModel}`,
    };
  }

  // If retrying after errors, upgrade the model
  if (options?.isRetry || (options?.previousErrors && options.previousErrors > 0)) {
    const upgradedTier: ModelTier = options.previousErrors && options.previousErrors > 1 ? 'opus' : 'sonnet';
    return {
      model: MODELS[upgradedTier],
      tier: upgradedTier,
      reason: `Upgraded to ${upgradedTier} after ${options.previousErrors} errors`,
    };
  }

  // Analyze task complexity
  const complexity = analyzeComplexity(task);

  // Get agent's default tier
  const agentTier = AGENT_MODEL_MAP[agentName] || 'sonnet';

  // Choose tier based on complexity and agent
  let tier: ModelTier;
  let reason: string;

  if (complexity === 'complex') {
    tier = 'opus';
    reason = 'Complex task requiring deep reasoning';
  } else if (complexity === 'simple') {
    // Use the cheaper of agent's tier or haiku
    tier = agentTier === 'haiku' ? 'haiku' : 'haiku';
    reason = 'Simple task, using cost-effective model';
  } else {
    // Medium complexity - use agent's default
    tier = agentTier;
    reason = `Standard task for ${agentName}`;
  }

  return {
    model: MODELS[tier],
    tier,
    reason,
  };
}

/**
 * Estimate token cost for a task
 */
export function estimateCost(
  tier: ModelTier,
  inputTokens: number,
  outputTokens: number
): { cost: number; breakdown: string } {
  const pricing = {
    haiku: { input: 0.25, output: 1.25 },
    sonnet: { input: 3.0, output: 15.0 },
    opus: { input: 15.0, output: 75.0 },
  };

  const p = pricing[tier];
  const inputCost = (inputTokens / 1_000_000) * p.input;
  const outputCost = (outputTokens / 1_000_000) * p.output;
  const total = inputCost + outputCost;

  return {
    cost: total,
    breakdown: `${tier}: $${inputCost.toFixed(4)} input + $${outputCost.toFixed(4)} output = $${total.toFixed(4)}`,
  };
}

/**
 * Get model info for display
 */
export function getModelInfo(tier: ModelTier): {
  name: string;
  emoji: string;
  description: string;
} {
  const info = {
    haiku: {
      name: 'Haiku',
      emoji: '⚡',
      description: 'Fast & cheap - for simple tasks',
    },
    sonnet: {
      name: 'Sonnet',
      emoji: '🎯',
      description: 'Balanced - for most coding',
    },
    opus: {
      name: 'Opus',
      emoji: '🧠',
      description: 'Best quality - for complex decisions',
    },
  };

  return info[tier];
}
