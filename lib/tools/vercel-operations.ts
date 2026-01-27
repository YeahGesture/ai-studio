/**
 * Vercel deployment operations
 * Requires: npm install @vercel/sdk
 */

interface DeploymentResult {
  success: boolean;
  deployment_id?: string;
  url?: string;
  status?: string;
  error?: string;
}

interface DeploymentStatus {
  status: string;
  url?: string;
  error?: string;
}

interface DeploymentLog {
  timestamp: string;
  text: string;
  type: string;
}

/**
 * Create a new Vercel deployment
 */
export async function createDeployment(
  gitBranch: string,
  environment: 'preview' | 'production' = 'preview'
): Promise<DeploymentResult> {
  try {
    // Check if Vercel token is configured
    if (!process.env.VERCEL_TOKEN) {
      return {
        success: false,
        error: 'VERCEL_TOKEN not configured',
      };
    }

    const response = await fetch('https://api.vercel.com/v13/deployments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: process.env.VERCEL_PROJECT_NAME,
        gitSource: {
          type: 'github',
          ref: gitBranch,
          repoId: process.env.GITHUB_REPO_ID,
        },
        target: environment,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return {
        success: false,
        error: `Vercel API error: ${error}`,
      };
    }

    const data = await response.json();

    return {
      success: true,
      deployment_id: data.id,
      url: `https://${data.url}`,
      status: data.readyState,
    };
  } catch (error) {
    return {
      success: false,
      error: String(error),
    };
  }
}

/**
 * Get deployment status
 */
export async function getDeploymentStatus(
  deploymentId: string
): Promise<DeploymentStatus> {
  try {
    if (!process.env.VERCEL_TOKEN) {
      return {
        status: 'ERROR',
        error: 'VERCEL_TOKEN not configured',
      };
    }

    const response = await fetch(
      `https://api.vercel.com/v13/deployments/${deploymentId}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
        },
      }
    );

    if (!response.ok) {
      return {
        status: 'ERROR',
        error: 'Failed to fetch deployment status',
      };
    }

    const data = await response.json();

    return {
      status: data.readyState,
      url: data.url ? `https://${data.url}` : undefined,
    };
  } catch (error) {
    return {
      status: 'ERROR',
      error: String(error),
    };
  }
}

/**
 * Get deployment build logs
 */
export async function getDeploymentLogs(
  deploymentId: string
): Promise<DeploymentLog[]> {
  try {
    if (!process.env.VERCEL_TOKEN) {
      return [];
    }

    const response = await fetch(
      `https://api.vercel.com/v2/deployments/${deploymentId}/events`,
      {
        headers: {
          Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
        },
      }
    );

    if (!response.ok) {
      return [];
    }

    const events = await response.json();

    return events.map((e: any) => ({
      timestamp: e.createdAt,
      text: e.text || e.payload?.text || '',
      type: e.type,
    }));
  } catch (error) {
    console.error('Error fetching deployment logs:', error);
    return [];
  }
}

/**
 * Cancel a deployment
 */
export async function cancelDeployment(
  deploymentId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.VERCEL_TOKEN) {
      return {
        success: false,
        error: 'VERCEL_TOKEN not configured',
      };
    }

    const response = await fetch(
      `https://api.vercel.com/v12/deployments/${deploymentId}/cancel`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
        },
      }
    );

    if (!response.ok) {
      return {
        success: false,
        error: 'Failed to cancel deployment',
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: String(error),
    };
  }
}
