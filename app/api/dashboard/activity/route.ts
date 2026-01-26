import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET() {
  try {
    // Get recent activity from session_messages and generated_files
    const activities: any[] = [];

    // Get recent session messages
    try {
      const messagesResult = await sql`
        SELECT
          sm.id,
          sm.message_type,
          sm.content,
          sm.created_at,
          a.name as agent_name,
          cs.id as session_id
        FROM session_messages sm
        LEFT JOIN agents a ON sm.agent_id = a.id
        LEFT JOIN collaboration_sessions cs ON sm.session_id = cs.id
        ORDER BY sm.created_at DESC
        LIMIT 5
      `;

      messagesResult.rows.forEach((row) => {
        activities.push({
          id: `msg-${row.id}`,
          type: 'message',
          agent: row.agent_name || 'System',
          action: row.message_type || 'sent message',
          detail: row.content?.substring(0, 100) || '',
          sessionId: row.session_id,
          timestamp: row.created_at,
        });
      });
    } catch (error) {
      console.log('No session_messages table yet');
    }

    // Get recent generated files
    try {
      const filesResult = await sql`
        SELECT
          gf.id,
          gf.file_path,
          gf.status,
          gf.created_at,
          gf.approved_at,
          a.name as agent_name,
          gf.session_id
        FROM generated_files gf
        LEFT JOIN agents a ON gf.agent_id = a.id
        ORDER BY gf.created_at DESC
        LIMIT 5
      `;

      filesResult.rows.forEach((row) => {
        const action =
          row.status === 'approved'
            ? 'approved'
            : row.status === 'rejected'
            ? 'rejected'
            : 'created';

        activities.push({
          id: `file-${row.id}`,
          type: 'file',
          agent: row.agent_name || 'Unknown',
          action: `${action} ${row.file_path}`,
          detail: row.file_path,
          sessionId: row.session_id,
          timestamp: row.approved_at || row.created_at,
        });
      });
    } catch (error) {
      console.log('No generated_files table yet');
    }

    // Sort by timestamp (most recent first)
    activities.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    // Return top 10
    return NextResponse.json({
      success: true,
      activities: activities.slice(0, 10),
    });
  } catch (error) {
    console.error('Dashboard activity error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
