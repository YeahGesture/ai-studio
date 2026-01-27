import { sql } from '@vercel/postgres';
import { Octokit } from '@octokit/rest';
import { 
  Repository, 
  Commit, 
  CommitReminder, 
  CommitStats, 
  CommitActivity,
  GitHubCommit 
} from '@/lib/types/commit-tracking';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

export class CommitTracker {
  /**
   * Add a repository to tracking
   */
  static async addRepository(owner: string, name: string): Promise<Repository> {
    const fullName = `${owner}/${name}`;
    
    try {
      // Check if repository already exists
      const existing = await sql`
        SELECT * FROM repositories WHERE full_name = ${fullName}
      `;
      
      if (existing.rows.length > 0) {
        return existing.rows[0] as Repository;
      }

      // Get repository info from GitHub
      const repoInfo = await octokit.repos.get({ owner, repo: name });
      
      const result = await sql`
        INSERT INTO repositories (name, owner, full_name, default_branch)
        VALUES (${name}, ${owner}, ${fullName}, ${repoInfo.data.default_branch})
        RETURNING *
      `;
      
      return result.rows[0] as Repository;
    } catch (error) {
      console.error('Error adding repository:', error);
      throw new Error(`Failed to add repository ${fullName}`);
    }
  }

  /**
   * Fetch and store latest commits from GitHub
   */
  static async syncCommits(repositoryId: number): Promise<void> {
    try {
      const repoResult = await sql`
        SELECT * FROM repositories WHERE id = ${repositoryId}
      `;
      
      if (repoResult.rows.length === 0) {
        throw new Error(`Repository with id ${repositoryId} not found`);
      }
      
      const repo = repoResult.rows[0] as Repository;
      
      // Get latest commit SHA from our database
      const latestCommitResult = await sql`
        SELECT sha FROM commits 
        WHERE repository_id = ${repositoryId} 
        ORDER BY committed_at DESC 
        LIMIT 1
      `;
      
      const latestSha = latestCommitResult.rows[0]?.sha;
      
      // Fetch commits from GitHub
      const commits = await octokit.repos.listCommits({
        owner: repo.owner,
        repo: repo.name,
        since: latestSha ? undefined : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // Last 30 days if no previous commits
        per_page: 100
      });
      
      // Filter out commits we already have
      const newCommits = latestSha 
        ? commits.data.filter(commit => commit.sha !== latestSha)
        : commits.data;
      
      // Store new commits
      for (const commit of newCommits) {
        await this.storeCommit(repositoryId, commit);
      }
      
      // Update repository timestamp
      await sql`
        UPDATE repositories 
        SET updated_at = CURRENT_TIMESTAMP 
        WHERE id = ${repositoryId}
      `;
      
    } catch (error) {
      console.error(`Error syncing commits for repository ${repositoryId}:`, error);
      throw error;
    }
  }

  /**
   * Store a single commit in the database
   */
  private static async storeCommit(repositoryId: number, gitHubCommit: GitHubCommit): Promise<void> {
    try {
      await sql`
        INSERT INTO commits (
          repository_id, 
          sha, 
          author_name, 
          author_email, 
          message, 
          committed_at
        )
        VALUES (
          ${repositoryId},
          ${gitHubCommit.sha},
          ${gitHubCommit.commit.author.name},
          ${gitHubCommit.commit.author.email},
          ${gitHubCommit.commit.message},
          ${gitHubCommit.commit.author.date}
        )
        ON CONFLICT (sha) DO NOTHING
      `;
      
      // Update daily stats
      await this.updateDailyStats(repositoryId, gitHubCommit);
      
    } catch (error) {
      console.error('Error storing commit:', error);
      throw error;
    }
  }

  /**
   * Update daily commit statistics
   */
  private static async updateDailyStats(repositoryId: number, gitHubCommit: GitHubCommit): Promise<void> {
    const commitDate = new Date(gitHubCommit.commit.author.date).toISOString().split('T')[0];
    
    await sql`
      INSERT INTO commit_stats (repository_id, date, commit_count, unique_authors, lines_added, lines_removed)
      VALUES (
        ${repositoryId}, 
        ${commitDate}::date, 
        1, 
        1, 
        ${gitHubCommit.stats?.additions || 0}, 
        ${gitHubCommit.stats?.deletions || 0}
      )
      ON CONFLICT (repository_id, date) 
      DO UPDATE SET 
        commit_count = commit_stats.commit_count + 1,
        lines_added = commit_stats.lines_added + ${gitHubCommit.stats?.additions || 0},
        lines_removed = commit_stats.lines_removed + ${gitHubCommit.stats?.deletions || 0}
    `;
  }

  /**
   * Setup commit reminder for a repository
   */
  static async setupReminder(config: {
    repository_id: number;
    agent_id?: number;
    project_id?: number;
    reminder_threshold_hours?: number;
  }): Promise<CommitReminder> {
    const thresholdHours = config.reminder_threshold_hours || 24;
    
    const result = await sql`
      INSERT INTO commit_reminders (
        repository_id, 
        agent_id, 
        project_id, 
        reminder_threshold_hours
      )
      VALUES (
        ${config.repository_id},
        ${config.agent_id || null},
        ${config.project_id || null},
        ${thresholdHours}
      )
      RETURNING *
    `;
    
    return result.rows[0] as CommitReminder;
  }

  /**
   * Check which repositories need commit reminders
   */
  static async checkForReminders(): Promise<CommitActivity[]> {
    const result = await sql`
      SELECT 
        r.*,
        cr.id as reminder_id,
        cr.agent_id,
        cr.project_id,
        cr.reminder_threshold_hours,
        cr.last_reminder_sent_at,
        c.sha as last_commit_sha,
        c.committed_at as last_commit_at,
        c.author_name as last_commit_author,
        c.message as last_commit_message
      FROM repositories r
      JOIN commit_reminders cr ON r.id = cr.repository_id
      LEFT JOIN commits c ON r.id = c.repository_id
      WHERE cr.is_active = true
      AND (
        c.id IS NULL 
        OR c.committed_at < NOW() - (cr.reminder_threshold_hours || ' hours')::interval
      )
      AND (
        cr.last_reminder_sent_at IS NULL 
        OR cr.last_reminder_sent_at < NOW() - INTERVAL '4 hours'
      )
      ORDER BY c.committed_at ASC NULLS FIRST
    `;
    
    const activities: CommitActivity[] = [];
    
    for (const row of result.rows) {
      const hoursSinceLastCommit = row.last_commit_at 
        ? Math.floor((Date.now() - new Date(row.last_commit_at).getTime()) / (1000 * 60 * 60))
        : null;
      
      // Get daily stats for the past 7 days
      const statsResult = await sql`
        SELECT * FROM commit_stats 
        WHERE repository_id = ${row.id} 
        AND date >= CURRENT_DATE - INTERVAL '7 days'
        ORDER BY date DESC
      `;
      
      activities.push({
        repository: {
          id: row.id,
          name: row.name,
          owner: row.owner,
          full_name: row.full_name,
          default_branch: row.default_branch,
          created_at: row.created_at,
          updated_at: row.updated_at
        },
        last_commit: row.last_commit_sha ? {
          id: 0, // We don't need the DB id for this
          repository_id: row.id,
          sha: row.last_commit_sha,
          author_name: row.last_commit_author,
          author_email: '',
          message: row.last_commit_message,
          committed_at: new Date(row.last_commit_at),
          created_at: new Date()
        } : undefined,
        hours_since_last_commit: hoursSinceLastCommit,
        should_remind: true,
        daily_stats: statsResult.rows as CommitStats[]
      });
    }
    
    return activities;
  }

  /**
   * Mark reminder as sent
   */
  static async markReminderSent(repositoryId: number, agentId?: number): Promise<void> {
    await sql`
      UPDATE commit_reminders 
      SET last_reminder_sent_at = CURRENT_TIMESTAMP
      WHERE repository_id = ${repositoryId}
      AND (agent_id = ${agentId || null} OR (agent_id IS NULL AND ${agentId} IS NULL))
    `;
  }

  /**
   * Get commit activity summary for a repository
   */
  static async getRepositoryActivity(repositoryId: number, days: number = 7): Promise<CommitActivity> {
    const repoResult = await sql`
      SELECT * FROM repositories WHERE id = ${repositoryId}
    `;
    
    if (repoResult.rows.length === 0) {
      throw new Error(`Repository with id ${repositoryId} not found`);
    }
    
    const repository = repoResult.rows[0] as Repository;
    
    // Get latest commit
    const latestCommitResult = await sql`
      SELECT * FROM commits 
      WHERE repository_id = ${repositoryId}
      ORDER BY committed_at DESC
      LIMIT 1
    `;
    
    const lastCommit = latestCommitResult.rows[0] as Commit | undefined;
    
    // Get daily stats
    const statsResult = await sql`
      SELECT * FROM commit_stats
      WHERE repository_id = ${repositoryId}
      AND date >= CURRENT_DATE - INTERVAL '${days} days'
      ORDER BY date DESC
    `;
    
    const hoursSinceLastCommit = lastCommit 
      ? Math.floor((Date.now() - new Date(lastCommit.committed_at).getTime()) / (1000 * 60 * 60))
      : null;
    
    return {
      repository,
      last_commit: lastCommit,
      hours_since_last_commit: hoursSinceLastCommit,
      should_remind: hoursSinceLastCommit !== null && hoursSinceLastCommit > 24,
      daily_stats: statsResult.rows as CommitStats[]
    };
  }
}