# 🛠️ Engineer + Claude Code Guide

## Overview

Your AI engineers now have **full Claude Code knowledge** and can push to GitHub. This guide shows you how to give them commands and ensure they use Claude Code properly.

---

## ✅ What's Configured

### Your Engineers Have:

**Frontend Engineer:**
- ✅ Claude Code development environment knowledge
- ✅ GitHub push capabilities (via branches + PRs)
- ✅ Memory of past implementations
- ✅ TypeScript and Next.js expertise

**Backend Engineer:**
- ✅ Claude Code development environment knowledge
- ✅ GitHub push capabilities (via branches + PRs)
- ✅ Memory of past implementations
- ✅ API and database expertise

### Their GitHub Workflow:

```
1. Create feature branch
2. Write code (using Claude Code techniques)
3. Commit to branch
4. Open Pull Request
5. Notify you for review
```

**They NEVER push directly to main** ✅

---

## 💬 How to Give Engineer Commands

### Example Commands:

**Simple Feature:**
```
You: "Add a dark mode toggle to the header"

Engineer will:
1. Plan the implementation
2. Create branch: feature/dark-mode-toggle
3. Write the code
4. Commit and open PR
5. Report back with PR link
```

**Bug Fix:**
```
You: "Fix the login page loading spinner"

Engineer will:
1. Investigate the issue
2. Create branch: fix/login-spinner
3. Fix the code
4. Test the fix
5. Commit and open PR
```

**Complex Feature:**
```
You: "Build a real-time chat system"

Engineer will:
1. Break down into tasks
2. Ask clarifying questions if needed
3. Create branch: feature/realtime-chat
4. Build incrementally
5. Keep you updated on progress
6. Open PR when ready
```

---

## 🎯 Ensuring They Use Claude Code

### They Already Know To:

**1. Use Claude Code Patterns:**
- Write clean, commented code
- Follow TypeScript best practices
- Use existing components
- Reference past implementations

**2. Leverage Memory:**
- Remember your preferences
- Build on past decisions
- Use patterns that worked before
- Learn from previous feedback

**3. Communicate Like Humans:**
- Explain their approach
- Ask when unsure
- Provide context
- Suggest alternatives

### Testing Their Knowledge:

**Test 1: Ask About Their Environment**
```
You: "What development tools do you have access to?"

Expected: They mention Claude Code, GitHub, file operations, terminal, etc.
```

**Test 2: Give Them a Task**
```
You: "Add a settings page"

Expected:
- They plan using Claude Code techniques
- Create a feature branch
- Write quality code
- Open a PR
- Don't push to main
```

**Test 3: Ask About Best Practices**
```
You: "How should we handle this feature?"

Expected: They reference past learnings, suggest patterns, explain trade-offs
```

---

## 📋 Command Templates

### For Features:
```
"Build [feature name]"
"Add [component/functionality]"
"Create [new page/section]"
"Implement [specific requirement]"
```

### For Fixes:
```
"Fix [bug description]"
"Resolve [issue details]"
"Debug [problem area]"
"Correct [specific error]"
```

### For Refactoring:
```
"Refactor [component/file]"
"Improve [area of code]"
"Optimize [feature/function]"
"Clean up [specific code]"
```

### For Research:
```
"How should we [approach]?"
"What's the best way to [task]?"
"Analyze [codebase/pattern]"
"Research [technology/solution]"
```

---

## 🔄 The Engineer Workflow

### What Happens When You Give a Command:

**Step 1: Understanding**
```
Engineer: "I understand you want [feature]. Let me plan this out..."
```

**Step 2: Planning**
```
Engineer: "Here's my approach:
1. Create [components]
2. Add [API endpoints]
3. Wire up [state management]
4. Test [functionality]"
```

**Step 3: Implementation**
```
Engineer: "Creating branch feature/[name]..."
[Writes code using Claude Code knowledge]
Engineer: "I've implemented [feature] with..."
```

**Step 4: Delivery**
```
Engineer: "Pull request opened: [PR URL]

Changes include:
- [File 1]: [What changed]
- [File 2]: [What changed]

Ready for your review!"
```

---

## 🎮 Live Examples

### Example 1: New Component

**You:**
```
"Add a notification bell icon to the header that shows unread count"
```

**Engineer Response:**
```
I'll add a notification bell to the header with an unread badge.

**Plan:**
1. Create NotificationBell component
2. Add unread count state management
3. Integrate into header
4. Style with your existing theme

**Implementation:**

[Creates branch: feature/notification-bell]

[Writes code...]

**Done!** Pull Request: https://github.com/YeahGesture/ai-studio/pull/123

Changes:
- components/NotificationBell.tsx - New component
- app/layout.tsx - Integrated in header
- lib/hooks/useNotifications.ts - Count logic

The bell shows a red badge when you have unread notifications.
Ready for review!
```

### Example 2: Bug Fix

**You:**
```
"The dashboard stats aren't updating in real-time"
```

**Engineer Response:**
```
I'll investigate and fix the dashboard stats refresh.

**Investigation:**
Looking at dashboard/page.tsx... I see the issue - the useEffect
isn't properly re-running when data changes.

**Fix:**

[Creates branch: fix/dashboard-stats-refresh]

[Fixes the code...]

**Fixed!** Pull Request: https://github.com/YeahGesture/ai-studio/pull/124

Root cause: Missing dependency in useEffect array
Solution: Added proper dependencies and cleanup

The dashboard now updates every 30 seconds as expected.
Tested locally and confirmed working!
```

### Example 3: Feature with Questions

**You:**
```
"Add user authentication"
```

**Engineer Response:**
```
I can implement user authentication! Quick questions to ensure
I build exactly what you need:

1. **Auth method**: Session-based or JWT tokens?
2. **Sign-up flow**: Email verification required?
3. **Social login**: Google/GitHub OAuth?
4. **Password rules**: Minimum requirements?

Let me know your preferences and I'll build it out!
```

---

## 🔒 Safety Features

### They Won't:
- ❌ Push directly to main
- ❌ Make breaking changes without asking
- ❌ Delete important code without confirmation
- ❌ Change database schemas without discussion
- ❌ Update dependencies without checking

### They Will:
- ✅ Always use feature branches
- ✅ Ask clarifying questions
- ✅ Explain their decisions
- ✅ Test their code
- ✅ Write clear PR descriptions
- ✅ Follow your coding standards

---

## 📊 Monitoring Their Work

### Check Their PRs:

**Good PR Signs:**
- Clear title and description
- Code follows your patterns
- Well-commented
- Tests included (if applicable)
- Follows TypeScript strict mode

**Review Checklist:**
```
[ ] Code quality is high
[ ] Follows existing patterns
[ ] No security issues
[ ] Properly tested
[ ] PR description is clear
[ ] Branch name makes sense
```

### Check Their Memory:

**Verify they remember:**
```
curl http://localhost:3000/api/agent-memory?agentId=3 | jq '.learnings'
```

**Verify their materials:**
```
curl http://localhost:3000/api/agents/3/materials | jq '.materials'
```

Should show "Claude Code Development Environment"

---

## 🚀 Advanced Usage

### Parallel Tasks:

**You can assign to both engineers:**
```
You → Frontend Engineer: "Build the UI for user profiles"
You → Backend Engineer: "Create the user profile API"
```

They'll work in parallel and coordinate through PRs.

### Iterative Development:

**You:**
```
"Build user authentication"
[Engineer creates PR]
You: "Add password reset"
[Engineer updates PR or creates new one]
You: "Add 2FA support"
[Engineer extends further]
```

### Learning From Feedback:

**After PR review:**
```
You: "Great work, but let's use composition instead of inheritance here"

[This gets saved to their learnings]

Next time: Engineer automatically uses composition pattern
```

---

## 🎯 Pro Tips

**1. Be Specific:**
```
❌ "Make it better"
✅ "Add loading states to all buttons"
```

**2. Reference Past Work:**
```
"Similar to how we built the login page, create a signup page"
```

**3. Set Constraints:**
```
"Build this feature using our existing Card component"
```

**4. Ask for Options:**
```
"What are 3 ways we could implement this?"
```

**5. Review Together:**
```
"Walk me through your implementation approach before you start"
```

---

## 🔍 Troubleshooting

### "Engineer isn't using Claude Code patterns"

**Fix:** They might need their knowledge refreshed:
```bash
curl -X POST http://localhost:3000/api/setup-claude-code-access
```

### "PRs aren't being created"

**Check:**
1. GitHub token is valid in .env.local
2. Engineer has GitHub functions available
3. Check console logs for errors

### "Engineer seems to forget things"

**Verify memory is working:**
```bash
curl http://localhost:3000/api/agent-memory?agentId=3
```

---

## 📚 Quick Reference

### Engineer IDs:
- Frontend Engineer: ID 3
- Backend Engineer: ID 7

### Key Endpoints:
- `/api/setup-claude-code-access` - Configure Claude Code knowledge
- `/api/agents/[id]/materials` - View their knowledge base
- `/api/agent-memory?agentId=[id]` - Check their learnings
- `/api/agent-chat` - Talk to them directly

### GitHub Functions:
- `commitFilesToBranch()` - Commit code to branch
- `createPullRequest()` - Open PR on GitHub

---

## ✅ Verification Checklist

Confirm your engineers are ready:

- [ ] Both engineers have "Claude Code Development Environment" material
- [ ] They understand to use feature branches
- [ ] They know to open PRs (not push to main)
- [ ] They reference past learnings
- [ ] They communicate clearly
- [ ] They ask questions when unsure
- [ ] PRs include good descriptions
- [ ] Code follows your standards

---

**Your engineers are ready to ship code with Claude Code!** 🚀

Give them commands, they'll create branches, write quality code, and open PRs for your review.

They work like senior engineers who happen to have perfect memory and never get tired.

---

## 🆕 NEW: Team Execution Mode

### The Issue You Reported

**Problem:** "The main issue right now is that the team isn't actually touching my code and I need them to be able to make changes"

**Fixed!** Team mode now has execution capabilities.

### How Team Mode Works Now

#### 💬 Chat Mode (Default - No Mode Selected)
**What it does:**
- Team discusses and reads your code
- They can use `read_file` and `list_files` to understand your codebase
- They make suggestions but DON'T write files
- Read-only, safe for exploration

**Use when:**
- Planning features
- Getting advice
- Understanding code
- Brainstorming approaches

**Console shows:**
```
💬 Team in chat mode - read-only
ℹ️ Agents can read files and suggest changes, but cannot write files
💡 Select Manual or Autonomous mode to let agents actually build things
```

#### 🎯 Manual Mode (Approval Required)
**What it does:**
- Team reads your code
- Team writes files
- Team prepares git commit
- **Stops and waits for your approval**
- You review diffs
- You approve → files written, PR created

**Use when:**
- You want to see changes before they happen
- Learning what the team does
- Important codebase modifications
- You want control

**Console shows:**
```
🚀 Team in manual mode - can write files
```

**You'll see an alert:**
```
✅ Team has prepared changes!

Review at: /approvals/abc123
Files changed: 3
```

#### 🚀 Autonomous Mode (Fully Automated)
**What it does:**
- Team reads your code
- Team writes files immediately
- Team commits automatically
- Team pushes to GitHub automatically
- Team creates PR automatically
- No approval needed

**Use when:**
- You trust the team
- You want speed
- Simple, well-defined tasks
- You'll review on GitHub anyway

**Console shows:**
```
🚀 Team in autonomous mode - can write files
```

**You'll see an alert:**
```
🎉 Team completed the work!

PR created: https://github.com/YeahGesture/ai-studio/pull/42
Files changed: 3
```

### The Mode Toggle

**Location:** Above the message input in team chat

**How to use:**
1. Click "Team" in the chat mode selector
2. Look above the message input
3. See the mode toggle with two options:
   - 🎯 Manual Mode [Approval Required]
   - 🚀 Autonomous Mode [Fully Automated]
4. Click the mode you want
5. The current mode indicator shows your selection
6. Send your message
7. Team executes in the selected mode

**Mode indicator shows:**
```
Current mode: 🎯 Manual (requires approval)
```
or
```
Current mode: 🚀 Autonomous (fully automated)
```

### Comparison: Team Mode vs 1:1 Engineer Mode

| Feature | Team Mode | 1:1 Engineer Mode |
|---------|-----------|-------------------|
| **Who works** | All 4 agents (CEO, Designer, Frontend, Backend) | Single agent |
| **Coordination** | Automatic - they work together | Manual - you direct one agent |
| **Best for** | Complete features | Specific tasks |
| **Execution** | Manual/Autonomous mode | Engineer Mode button |
| **Planning** | CEO provides strategy | Engineer plans directly |
| **Design** | Designer handles UI | Engineer does basic styling |
| **PRs** | Single PR with all changes | Single PR from one agent |

**Example task: "Add dark mode toggle"**

**Team Mode (Manual):**
```
CEO: Plans dark mode architecture
Designer: Designs the toggle UI and color scheme
Frontend Eng: Implements the toggle component
Backend Eng: Adds user preference API (if needed)

→ All changes in one approval request
→ You review, approve once
→ One cohesive PR created
```

**1:1 Engineer Mode:**
```
You → Frontend Eng: "Add dark mode toggle"
Frontend Eng: Implements everything themselves
- Creates toggle
- Applies basic styling
- Wires up state

→ Single engineer does all work
→ Simpler but less sophisticated
→ One PR from that engineer
```

### When to Use Which Mode

**Use Team Mode when:**
- Building complete features
- Need design + engineering together
- Want strategic planning (CEO input)
- Complex multi-component work
- Want the "full agency" experience

**Use 1:1 Engineer Mode when:**
- Specific technical task
- Bug fix
- Code refactoring
- Working with one part of codebase
- Direct, focused work

### The Fix Applied

**Before:**
- Team mode only had conversational chat
- Agents discussed but never wrote files
- Mode toggle was cosmetic
- You had to manually copy-paste suggested code

**After (just fixed):**
- Team mode routes to `runAutonomous` when Manual/Autonomous selected
- Agents actually write files, commit, push, create PRs
- Mode toggle is functional
- Mode indicator always visible
- Clear alerts when team completes work

**Files modified:**
- `app/api/run-project/route.ts` - Routes to execution mode
- `app/page.tsx` - Mode toggle always visible, shows indicator

### Testing It Works

**Test 1: Manual Mode**
1. Open team chat
2. Select 🎯 Manual Mode
3. Say: "Add a dark mode toggle"
4. Wait for alert: "✅ Team has prepared changes!"
5. Click link to review changes
6. Approve
7. Verify: `git status` shows modified files
8. Verify: PR created on GitHub

**Test 2: Autonomous Mode**
1. Open team chat
2. Select 🚀 Autonomous Mode
3. Say: "Fix the button alignment in header"
4. Wait for alert: "🎉 Team completed the work!"
5. Click PR link
6. Verify: PR exists on GitHub
7. Verify: Files were modified

**Test 3: Chat Mode (No Mode)**
1. Open team chat
2. Don't select any mode
3. Say: "How should we structure authentication?"
4. Team responds with suggestions
5. No files written
6. No PR created
7. Console shows: "💬 Team in chat mode - read-only"

### Summary

Your team now has three modes:

1. **💬 Chat** - Discuss, read code, suggest (no writes)
2. **🎯 Manual** - Execute with your approval
3. **🚀 Autonomous** - Execute immediately

The mode you choose determines whether they just talk or actually build.

**The issue is fixed** - your team can now touch your code! 🎉
