import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { writeFile } from '@/lib/tools/file-operations';
import {
  stageFiles,
  commitChanges,
  pushBranch,
} from '@/lib/tools/git-operations';
import { createPullRequest } from '@/lib/tools/github-operations';

// POST: Execute an approved action
export async function POST(
  request: Request,
  { params }: { params: Promise<{ approvalId: string }> }
) {
  try {
    const { approvalId } = await params;

    // Get approval details
    const result = await sql`
      SELECT * FROM pending_approvals
      WHERE id = ${parseInt(approvalId)}
        AND status = 'approved'
    `;

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Approval not found or not approved' },
        { status: 404 }
      );
    }

    const approval = result.rows[0];
    const fileChanges = approval.file_changes || [];

    // Execute based on approval type
    if (approval.approval_type === 'file_changes_and_git') {
      // Write files
      const writtenFiles: string[] = [];
      for (const change of fileChanges) {
        const writeResult = await writeFile(change.path, change.content);
        if (writeResult.success) {
          writtenFiles.push(change.path);
          console.log(`✅ Wrote ${change.path}`);
        } else {
          console.error(`❌ Failed to write ${change.path}:`, writeResult.error);
        }
      }

      if (writtenFiles.length === 0) {
        return NextResponse.json(
          { success: false, error: 'No files were written' },
          { status: 500 }
        );
      }

      // Stage files
      await stageFiles(writtenFiles);

      // Commit
      const commitResult = await commitChanges(approval.commit_message);
      if (!commitResult.success) {
        return NextResponse.json(
          { success: false, error: `Commit failed: ${commitResult.error}` },
          { status: 500 }
        );
      }

      console.log('✅ Changes committed');

      // Push
      const pushResult = await pushBranch(approval.git_branch);
      if (!pushResult.success) {
        return NextResponse.json(
          { success: false, error: `Push failed: ${pushResult.error}` },
          { status: 500 }
        );
      }

      console.log('✅ Branch pushed');

      // Create PR
      const prResult = await createPullRequest({
        title: approval.commit_message.split('\n')[0],
        body: approval.commit_message,
        head: approval.git_branch,
      });

      if (!prResult.success) {
        return NextResponse.json(
          { success: false, error: `PR creation failed: ${prResult.error}` },
          { status: 500 }
        );
      }

      console.log(`✅ PR created: ${prResult.pr_url}`);

      // Mark as executed
      await sql`
        UPDATE pending_approvals
        SET status = 'executed'
        WHERE id = ${parseInt(approvalId)}
      `;

      return NextResponse.json({
        success: true,
        pr_url: prResult.pr_url,
        pr_number: prResult.pr_number,
        files_written: writtenFiles.length,
      });
    }

    return NextResponse.json(
      { success: false, error: 'Unknown approval type' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Execute approval error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
