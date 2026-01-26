# PR Feedback Learning System

## Overview

Your AI agents learn from every PR review you give them. The more feedback you provide, the smarter they get at understanding your preferences and standards.

## How It Works

### 1. Submit PR Feedback

When you review a PR (manual or webhook), call the API:

```bash
curl -X POST https://your-app.vercel.app/api/pr-feedback \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": 123,
    "prUrl": "https://github.com/user/repo/pull/456",
    "prNumber": 456,
    "status": "approved",
    "feedbackSummary": "Great work! Love the mobile-first approach.",
    "detailedFeedback": "The responsive design is excellent. Minor: add more comments in the handleSubmit function."
  }'
```

### 2. Agents Learn Automatically

The system analyzes your feedback and creates learnings:

**CEO learns:**
- ✅ Project scope clarity
- ✅ Timeline management
- ✅ Requirement definitions

**Designer learns:**
- 🎨 Color preferences
- 📱 Mobile-first priorities
- ♿ Accessibility standards
- 📏 Spacing and layout preferences

**Engineer learns:**
- 📝 Documentation requirements
- 🧪 Testing expectations
- ⚡ Performance standards
- 🔧 Component structure preferences
- 📦 Dependency choices

### 3. Learnings Get Injected

Next time agents work, they see:
```
## Learning from Past PR Reviews

### ✅ Approaches That Worked Well:
1. Project: Mobile redesign
   Feedback: Excellent mobile-first design
   Status: approved

### ⚠️ Areas That Needed Improvement:
1. Project: Form implementation
   Feedback: Needs more test coverage

### 📋 Key Takeaways for Engineer:
- User expects thorough code comments and documentation
- Include comprehensive tests with all implementations
- Performance optimization is important
```

## API Endpoints

### POST /api/pr-feedback
Submit new PR review feedback

**Body:**
```json
{
  "projectId": 123,
  "prUrl": "https://github.com/user/repo/pull/456",
  "prNumber": 456,
  "status": "approved | changes_requested | commented | merged | closed",
  "feedbackSummary": "Brief summary",
  "detailedFeedback": "Detailed review comments"
}
```

**Response:**
```json
{
  "success": true,
  "feedbackId": 789,
  "message": "PR feedback saved and learnings extracted"
}
```

### GET /api/pr-feedback
View all PR feedback

**Query params:**
- `projectId` (optional) - Filter by project

**Response:**
```json
{
  "success": true,
  "feedback": [
    {
      "id": 789,
      "project_id": 123,
      "pr_url": "https://github.com/...",
      "status": "approved",
      "feedback_summary": "...",
      "created_at": "2024-01-20T..."
    }
  ]
}
```

### GET /api/agent-memory
View what agents have learned

**Response:**
```json
{
  "agents": [
    {
      "agentId": 3,
      "agentName": "Frontend Engineer",
      "learningCount": 15,
      "topLearnings": [...]
    }
  ]
}
```

## Feedback Status Types

- **approved** - PR looks good, approved
- **changes_requested** - Needs revisions before merge
- **commented** - General feedback, no blocking issues
- **merged** - PR was merged (successful outcome)
- **closed** - PR was closed without merging

## Learning Confidence System

- New learnings start at **0.8-1.6x confidence**
- Each time a pattern repeats, confidence increases
- Max confidence: **2.0x**
- High-confidence learnings appear first in agent context

## Webhook Integration (Future)

Set up a GitHub webhook to auto-submit feedback:

```javascript
// GitHub webhook endpoint
app.post('/webhook/github', async (req, res) => {
  const { action, pull_request, review } = req.body;

  if (action === 'submitted') {
    await fetch('https://your-app.vercel.app/api/pr-feedback', {
      method: 'POST',
      body: JSON.stringify({
        projectId: getProjectId(pull_request),
        prUrl: pull_request.html_url,
        prNumber: pull_request.number,
        status: review.state,
        feedbackSummary: review.body.substring(0, 200),
        detailedFeedback: review.body
      })
    });
  }
});
```

## Database Schema

```sql
-- PR Feedback
CREATE TABLE pr_feedback (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id),
  pr_url TEXT NOT NULL,
  pr_number INTEGER,
  status TEXT NOT NULL,
  feedback_summary TEXT,
  detailed_feedback TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Agent Learnings
CREATE TABLE agent_learnings (
  id SERIAL PRIMARY KEY,
  agent_id INTEGER REFERENCES agents(id),
  learning_type TEXT NOT NULL,
  context TEXT NOT NULL,
  lesson TEXT NOT NULL,
  confidence DECIMAL DEFAULT 1.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_reinforced TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Examples

### Example 1: Approved PR with Positive Feedback
```bash
curl -X POST /api/pr-feedback -d '{
  "projectId": 1,
  "prUrl": "https://github.com/user/repo/pull/10",
  "status": "approved",
  "feedbackSummary": "Perfect! Love the TypeScript types and test coverage."
}'
```

**What Agents Learn:**
- Engineer: "Strong typing is appreciated"
- Engineer: "Comprehensive tests are expected"

### Example 2: Changes Requested
```bash
curl -X POST /api/pr-feedback -d '{
  "projectId": 2,
  "prUrl": "https://github.com/user/repo/pull/11",
  "status": "changes_requested",
  "feedbackSummary": "Needs more accessible color contrast",
  "detailedFeedback": "The blue text on gray background fails WCAG AA standards."
}'
```

**What Agents Learn:**
- Designer: "Accessibility is high priority"
- Designer: "Check WCAG standards for all color choices"

## Contributing

To improve the learning extraction logic:

1. Edit `app/api/pr-feedback/route.ts`
2. Update the `extractLearningsFromFeedback()` function
3. Add new keyword patterns or logic
4. Submit PR with examples

## Viewing Agent Intelligence

```bash
# See what all agents have learned
curl https://your-app.vercel.app/api/agent-memory

# See specific agent's learnings
curl https://your-app.vercel.app/api/agent-memory?agentId=3

# View PR feedback history
curl https://your-app.vercel.app/api/pr-feedback
```

## Best Practices

1. **Be Specific** - "Add comments to complex functions" is better than "improve code"
2. **Be Consistent** - Use similar language for similar issues so agents recognize patterns
3. **Provide Examples** - "Like the error handling in UserForm.tsx" teaches concrete patterns
4. **Balance Positive & Negative** - Agents learn from both what works and what doesn't
5. **Review Regularly** - Check `/api/agent-memory` to see what they've learned

---

The more you use it, the smarter your team gets! 🧠✨
