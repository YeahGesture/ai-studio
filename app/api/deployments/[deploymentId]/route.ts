import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { getDeploymentStatus, getDeploymentLogs } from '@/lib/tools/vercel-operations';

// GET: Get deployment details
export async function GET(
  request: Request,
  { params }: { params: Promise<{ deploymentId: string }> }
) {
  try {
    const { deploymentId } = await params;

    // Get deployment from database
    const result = await sql`
      SELECT * FROM deployments
      WHERE id = ${parseInt(deploymentId)}
    `;

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Deployment not found' },
        { status: 404 }
      );
    }

    const deployment = result.rows[0];

    // Get live status from Vercel if deployment is still in progress
    if (
      deployment.vercel_deployment_id &&
      (deployment.status === 'BUILDING' ||
        deployment.status === 'QUEUED' ||
        deployment.status === 'INITIALIZING')
    ) {
      const liveStatus = await getDeploymentStatus(deployment.vercel_deployment_id);

      if (liveStatus.status !== 'ERROR') {
        // Update database with latest status
        await sql`
          UPDATE deployments
          SET
            status = ${liveStatus.status},
            deployment_url = ${liveStatus.url || deployment.deployment_url},
            completed_at = ${liveStatus.status === 'READY' ? new Date().toISOString() : deployment.completed_at}
          WHERE id = ${parseInt(deploymentId)}
        `;

        deployment.status = liveStatus.status;
        if (liveStatus.url) {
          deployment.deployment_url = liveStatus.url;
        }
      }
    }

    // Get logs from Vercel
    let logs = [];
    if (deployment.vercel_deployment_id) {
      logs = await getDeploymentLogs(deployment.vercel_deployment_id);
    }

    return NextResponse.json({
      success: true,
      deployment,
      logs,
    });
  } catch (error) {
    console.error('Get deployment error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
