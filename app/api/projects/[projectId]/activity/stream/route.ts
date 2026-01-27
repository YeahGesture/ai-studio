import { sql } from '@vercel/postgres';

// GET: Server-Sent Events stream for real-time activity updates
export async function GET(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let lastTimestamp = new Date();

      const sendUpdate = async () => {
        try {
          // Get activities since last timestamp
          const activities = await sql`
            SELECT
              a.*,
              ag.name as agent_name,
              ag.role as agent_role
            FROM agent_activities a
            JOIN agents ag ON a.agent_id = ag.id
            WHERE a.project_id = ${parseInt(projectId)}
              AND a.created_at > ${lastTimestamp.toISOString()}
            ORDER BY a.created_at DESC
          `;

          if (activities.rows.length > 0) {
            // Update last timestamp
            lastTimestamp = new Date(activities.rows[0].created_at);

            // Send data
            const data = `data: ${JSON.stringify({
              type: 'activities',
              activities: activities.rows,
            })}\n\n`;
            controller.enqueue(encoder.encode(data));
          }

          // Send heartbeat
          const heartbeat = `data: ${JSON.stringify({ type: 'heartbeat' })}\n\n`;
          controller.enqueue(encoder.encode(heartbeat));
        } catch (error) {
          console.error('Stream error:', error);
        }
      };

      // Initial send
      try {
        const activities = await sql`
          SELECT
            a.*,
            ag.name as agent_name,
            ag.role as agent_role
          FROM agent_activities a
          JOIN agents ag ON a.agent_id = ag.id
          WHERE a.project_id = ${parseInt(projectId)}
          ORDER BY a.created_at DESC
          LIMIT 20
        `;

        const data = `data: ${JSON.stringify({
          type: 'initial',
          activities: activities.rows,
        })}\n\n`;
        controller.enqueue(encoder.encode(data));
      } catch (error) {
        console.error('Initial send error:', error);
      }

      // Poll every 2 seconds
      const interval = setInterval(sendUpdate, 2000);

      // Cleanup on disconnect
      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
