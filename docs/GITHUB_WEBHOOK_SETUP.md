# GitHub Webhook Setup Guide

## Overview

Your AI agents now learn automatically from GitHub PR reviews. When you review a PR, GitHub sends the feedback directly to your AI Studio, and the meta-agent analyzes it to create learnings.

## Setup Instructions

### 1. Get Your Webhook URL

Your webhook endpoint is:
```
https://ai-studio-gilt-one.vercel.app/api/github-webhook
```

### 2. Get Your Webhook Secret

The secret is already configured in Vercel:
```
a4e98f0f5a267b225666ef51b39c12cad7cd007393c335bcd1d19cd2f59ca14b
```

### 3. Add Webhook to GitHub Repository

1. Go to your GitHub repository: https://github.com/YeahGesture/ai-studio
2. Click **Settings** → **Webhooks** → **Add webhook**
3. Configure:

   - **Payload URL**: `https://ai-studio-gilt-one.vercel.app/api/github-webhook`
   - **Content type**: `application/json`
   - **Secret**: `a4e98f0f5a267b225666ef51b39c12cad7cd007393c335bcd1d19cd2f59ca14b`
   - **Which events**: Select "Let me select individual events"
     - ✅ Check: **Pull request reviews**
     - ✅ Check: **Pull requests** (optional, for additional context)
   - **Active**: ✅ Checked

4. Click **Add webhook**

### 4. Branch Naming Convention

For the webhook to work, PR branches must include the project ID:

**Format**: `ai-studio/project-{PROJECT_ID}/feature-name`

**Examples**:
- `ai-studio/project-1/add-login`
- `ai-studio/project-5/responsive-design`
- `ai-studio/project-12/api-optimization`

The webhook extracts the project ID from the branch name to associate feedback with the correct project.

## How It Works

### Automatic Flow:

1. You create a PR from branch `ai-studio/project-5/new-feature`
2. Your agents create the implementation
3. You review the PR on GitHub:
   - ✅ **Approve** → Agents learn this approach works
   - 🔄 **Request Changes** → Agents learn what needs improvement
   - 💬 **Comment** → Agents get general feedback
4. GitHub webhook fires → Your AI Studio receives the review
5. PR feedback saved to database
6. Meta-agent analyzes feedback weekly and creates learnings
7. Next time agents work, they reference these learnings

### Manual Analysis:

To manually trigger the meta-agent to analyze recent feedback:

```bash
curl https://ai-studio-gilt-one.vercel.app/api/analyze-feedback
```

This analyzes all PR feedback from the last 7 days.

## Testing the Webhook

### Test 1: Check Webhook Delivery

1. After adding the webhook in GitHub, click on it in Settings → Webhooks
2. Scroll to **Recent Deliveries**
3. Create a test PR review
4. Check that delivery appears with ✅ green checkmark

### Test 2: Verify Feedback Saved

```bash
# Check that feedback was saved
curl https://ai-studio-gilt-one.vercel.app/api/pr-feedback
```

You should see your review feedback in the response.

### Test 3: Trigger Learning Analysis

```bash
# Manually trigger meta-agent analysis
curl https://ai-studio-gilt-one.vercel.app/api/analyze-feedback
```

Check the Vercel logs to see learnings being created:
```bash
vercel logs --follow
```

## What Agents Learn From

### CEO Learns From:
- Project scope clarity
- Timeline management feedback
- Strategic direction comments
- Overall project structure approval

### Designer Learns From:
- Color and palette feedback
- Spacing and layout comments
- Mobile/responsive design feedback
- Accessibility mentions
- Visual design approval

### Engineer Learns From:
- Code comment/documentation feedback
- Testing coverage mentions
- TypeScript/typing comments
- Performance feedback
- Component structure comments
- Dependency choice feedback

## Meta-Agent Analysis

The meta-agent (powered by Claude Sonnet 4) analyzes feedback patterns and creates learnings with confidence scores:

- **0.8-1.0**: New learnings
- **1.0-1.5**: Reinforced patterns
- **1.5-2.0**: Strong, repeated preferences

High-confidence learnings appear first in agent context and have more influence.

## Monitoring

### View Agent Learnings:

```bash
curl https://ai-studio-gilt-one.vercel.app/api/agent-memory
```

### View PR Feedback History:

```bash
# All feedback
curl https://ai-studio-gilt-one.vercel.app/api/pr-feedback

# Specific project
curl https://ai-studio-gilt-one.vercel.app/api/pr-feedback?projectId=5
```

### View Vercel Logs:

```bash
vercel logs --follow
```

Look for:
- `✅ Saved PR feedback for project X`
- `🧠 Meta-agent analyzing recent PR feedback...`
- `✨ New learning: ...`
- `📈 Reinforced learning: ...`

## Troubleshooting

### Webhook Not Firing

1. Check GitHub webhook page shows deliveries
2. Verify webhook secret matches Vercel env var
3. Check branch name includes `project-{ID}` pattern

### Feedback Not Saving

1. Check Vercel logs for errors
2. Verify database connection (PR feedback table exists)
3. Test endpoint manually:

```bash
curl -X POST https://ai-studio-gilt-one.vercel.app/api/pr-feedback \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": 1,
    "prUrl": "https://github.com/user/repo/pull/1",
    "prNumber": 1,
    "status": "approved",
    "feedbackSummary": "Test feedback"
  }'
```

### Learnings Not Creating

1. Manually trigger analysis: `curl https://ai-studio-gilt-one.vercel.app/api/analyze-feedback`
2. Check Vercel logs for meta-agent output
3. Verify `agent_learnings` table exists in database

## Future: Automated Learning Schedule

To automatically run the meta-agent weekly, add a Vercel Cron job:

**vercel.json**:
```json
{
  "crons": [
    {
      "path": "/api/analyze-feedback",
      "schedule": "0 0 * * 0"
    }
  ]
}
```

This runs every Sunday at midnight UTC.

## Security

- ✅ Webhook signatures verified with HMAC SHA256
- ✅ Secret stored in Vercel environment variables
- ✅ Only accepts requests with valid GitHub signatures
- ✅ Project ID extracted from branch name (prevents unauthorized learning)

---

Your agents now learn automatically from every PR review you give them. The more you review, the smarter they get! 🚀
