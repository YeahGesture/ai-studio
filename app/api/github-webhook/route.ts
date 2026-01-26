import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

function verifySignature(payload: string, signature: string): boolean {
  const secret = process.env.GITHUB_WEBHOOK_SECRET || '';
  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}

export async function POST(request: Request) {
  try {
    const payload = await request.text();
    const signature = request.headers.get('x-hub-signature-256') || '';

    // Verify webhook is from GitHub
    if (!verifySignature(payload, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(payload);

    // Handle PR review events
    if (event.action === 'submitted' && event.review) {
      const { pull_request, review } = event;

      // Extract project ID from PR branch name (ai-studio/project-X)
      const branchMatch = pull_request.head.ref.match(/project-(\d+)/);
      if (!branchMatch) {
        return NextResponse.json({ success: true, message: 'Not an AI Studio PR' });
      }

      const projectId = parseInt(branchMatch[1]);
      const status = review.state.toLowerCase(); // 'approved', 'changes_requested', 'commented'

      // Save feedback to database
      await sql`
        INSERT INTO pr_feedback (
          project_id,
          pr_url,
          pr_number,
          status,
          feedback_summary,
          detailed_feedback
        )
        VALUES (
          ${projectId},
          ${pull_request.html_url},
          ${pull_request.number},
          ${status},
          ${review.body || 'No summary'},
          ${JSON.stringify(review)}
        )
      `;

      console.log('✅ Saved PR feedback for project', projectId);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
