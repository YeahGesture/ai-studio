# Engineer Mode - Making Your AI Engineers Like Claude Code

## The Problem You Had

Your AI engineers could only **talk** about code, not **do** anything:
- ❌ Could suggest changes but not write files
- ❌ Could discuss architecture but not implement it
- ❌ Were "lost" when asked to make changes
- ❌ Couldn't see your actual codebase
- ❌ Just conversational, not action-oriented

## What I Fixed

### 1. ✅ File Access (Read-Only in Chat)

**Files Modified:**
- `lib/agents/orchestrator.ts` - Added file reading tools
- `lib/agents/prompts.ts` - Updated all agent prompts

**What Changed:**
- All agents can now use `read_file(path)` and `list_files(dir)`
- They check your actual code before responding
- Console shows: `🔧 Frontend Engineer using tool: read_file`
- No more being "lost" - they see what you have

### 2. ⚡ Engineer Mode (Full Execution)

**Files Created:**
- `app/api/engineer-mode/route.ts` - Execution API
- `components/EngineerModeButton.tsx` - UI trigger

**Files Modified:**
- `app/page.tsx` - Added Engineer Mode button to header

**What It Does:**
When you click "⚡ Execute Mode" in 1:1 chat:
- Engineer can **write files** (not just suggest)
- Engineer can **commit changes**
- Engineer can **create PRs**
- Engineer can **deploy to Vercel**

Just like me (Claude Code)!

### 3. 🎯 Proactive Prompting

**Updated Prompts:**
All engineers now have instructions to:
- ✅ Be specific with file paths and code examples
- ✅ Show complete implementations, not just suggestions
- ✅ Think action-oriented (like Claude Code)
- ✅ Offer concrete next steps
- ✅ Be thorough and production-ready

## How Your Engineers Work Now

### Regular Chat Mode (Safe)
```
You: "How can I improve the login page?"

Engineer:
1. Uses read_file("app/login/page.tsx") [reads your code]
2. Analyzes the actual implementation
3. Responds: "I see your current login page at line 45.
   Here's the complete improved version:
   [shows full code with file path]"
4. Can discuss but won't change files
```

### Engineer Mode (Execution)
```
You: Click "⚡ Execute Mode" button

Dialog opens:
  Task: "Add dark mode toggle to header"
  Mode: Manual or Autonomous

You: Click "Execute Task"

Engineer:
1. Reads existing header code
2. Writes new dark mode component
3. Updates header to include toggle
4. Commits changes
5. Creates PR

Result:
- Manual: You approve changes first
- Autonomous: PR created immediately
```

## Comparison: Before vs After

### Before
```
You: "Add a settings page"

Engineer: "Here's how I would structure a settings page:
- Create a new component
- Add routing
- Style with Tailwind
[just suggestions, no action]"

You: "Okay... so now what?"
Engineer: "You can implement those suggestions"
```

### After
```
You: "Add a settings page"

Engineer: "Let me check your current structure first..."
[uses read_file to see app/page.tsx and routing]

Engineer: "I see you're using App Router. Here's the complete
implementation:

**File: app/settings/page.tsx**
```tsx
'use client';
// [complete working code]
```

Want me to implement this? Click 'Execute Mode' and I'll:
1. Create the file
2. Update navigation
3. Commit and create PR"

You: [clicks Execute Mode]
Engineer: [actually does it]
```

## The Key Differences

| Feature | Before | After |
|---------|--------|-------|
| See your code | ❌ Blind | ✅ Can read files |
| Understand context | ❌ Guessing | ✅ Reads actual code |
| Write code | ❌ Suggest only | ✅ Execute Mode does it |
| Git operations | ❌ No | ✅ Commits & PRs |
| Deploy | ❌ No | ✅ Vercel integration |
| Proactive | ❌ Passive | ✅ Action-oriented |
| Like Claude Code | ❌ Just chat | ✅ Full capabilities |

## How to Use Engineer Mode

### Step 1: Chat Normally
Talk to any engineer in 1:1 mode. They'll read your code and give specific suggestions.

### Step 2: When You Want Action
Click the "⚡ Execute Mode" button in the header.

### Step 3: Give Instructions
```
Task: "Refactor the login form to use React Hook Form"
Mode: Manual (approve changes first)
```

### Step 4: Execute
Engineer will:
1. Read your current login form
2. Install dependencies if needed
3. Write the refactored version
4. Update imports and types
5. Create a PR with changes

### Step 5: Review
- **Manual mode**: Review changes at `/approvals/[id]`
- **Autonomous mode**: PR created, review on GitHub

## Use Cases

### 1. Quick Fixes
```
Engineer Mode → "Fix the TypeScript errors in UserProfile.tsx"
→ Engineer reads file, fixes errors, creates PR
```

### 2. New Features
```
Engineer Mode → "Add pagination to the user list"
→ Engineer reads list component, implements pagination, tests, creates PR
```

### 3. Refactoring
```
Engineer Mode → "Convert class components to functional components"
→ Engineer reads all components, converts them, maintains functionality, creates PR
```

### 4. Full Features
```
Engineer Mode → "Add authentication with JWT and refresh tokens"
→ Engineer implements auth flow, creates API endpoints, updates UI, creates PR
```

## Safety Features

### Read-Only by Default
In normal chat, engineers can **only read** files:
- ✅ Safe for discussions
- ✅ Can analyze your code
- ✅ No accidental changes
- ✅ Can suggest improvements

### Execution Requires Explicit Action
Engineer Mode requires:
- ✅ Clicking the "Execute Mode" button
- ✅ Describing what you want
- ✅ Choosing manual/autonomous
- ✅ Clicking "Execute Task"

### Manual Mode = Full Control
If you select Manual mode:
- ✅ Review every file change
- ✅ See diffs before applying
- ✅ Approve or reject
- ✅ Provide feedback

### Autonomous Mode = Speed
If you select Autonomous:
- ⚡ Changes applied immediately
- ⚡ PR created automatically
- ⚡ Review on GitHub after
- ⚠️ More trust required

## Console Output

When engineers work, you'll see:

```bash
# Reading files (normal chat)
🔧 Frontend Engineer using tool: read_file
🔧 Frontend Engineer using tool: list_files

# Executing changes (Engineer Mode)
🚀 Starting manual mode for project 42
👔 CEO planning...
🎨 Designer working...
💻 Frontend Engineer coding...
✅ Frontend Engineer completed with 5 tool uses
📝 Modified 3 files
⏸️  Manual mode: Creating approval for file changes
```

## Examples

### Example 1: Read and Suggest
```
You: "Review my API routes"

Engineer:
[reads app/api/*/route.ts files]
"I've reviewed your 5 API routes. Here's what I found:

✅ Good:
- Proper error handling in /users
- TypeScript types well defined

⚠️ Improvements needed:
- /posts/route.ts:15 - Missing input validation
- /comments/route.ts:32 - SQL injection risk

Want me to fix these? Use Execute Mode and I'll:
1. Add Zod validation
2. Use parameterized queries
3. Create PR with fixes"
```

### Example 2: Execute and Build
```
You: [Click Execute Mode]
Task: "Add email notifications"
Mode: Manual

Engineer:
✅ Read existing user model
✅ Created lib/email/sendgrid.ts
✅ Created app/api/notifications/route.ts
✅ Updated user registration to send welcome email
✅ Added email templates

📋 Changes ready for approval:
- 4 files created
- 2 files modified
View at: /approvals/7
```

## Configuration

No additional setup needed! Just use it:

1. ✅ File access works immediately
2. ✅ Engineer Mode button appears in 1:1 chats
3. ✅ All existing environment variables apply (GitHub, Vercel)

## Limitations

### What Engineers Can't Do
- ❌ Run arbitrary bash commands (for security)
- ❌ Access external APIs in chat mode
- ❌ Modify system files outside project

### What They Can Do
- ✅ Read any project file
- ✅ Write files (in Execute Mode)
- ✅ Commit changes
- ✅ Create PRs
- ✅ Deploy to Vercel
- ✅ Use their full memory and context

## Tips for Best Results

### 1. Be Specific
```
❌ "Make the app better"
✅ "Add loading spinners to all async operations"
```

### 2. Use Read Mode First
Talk to engineer normally first:
- Let them read your code
- Get their suggestions
- Discuss the approach
Then use Execute Mode to implement

### 3. Start with Manual Mode
Until you trust the engineers:
- Use Manual mode
- Review all changes
- Provide feedback
Then graduate to Autonomous

### 4. Give Context
```
Good: "Refactor UserList.tsx to use React Query
      for data fetching. Keep the existing filters."

Better than: "Use React Query"
```

## Troubleshooting

### Engineer seems lost
- Make sure they're reading files: look for `🔧 using tool: read_file` in console
- If not, ask explicitly: "Can you read app/page.tsx first?"

### Execute Mode not working
- Check console for errors
- Verify GitHub token is valid
- Ensure you have write access to the repo

### Changes not applied
- In Manual mode: Go to `/approvals/[id]` and approve
- In Autonomous mode: Check GitHub for the PR

### Want to revert
- Manual mode: Just reject the approval
- Autonomous mode: Close the PR on GitHub

## The Bottom Line

Your engineers are now like Claude Code:
- ✅ Can see your actual codebase
- ✅ Provide specific, actionable suggestions
- ✅ Can execute changes when you want
- ✅ Create PRs and deploy
- ✅ Work in safe or fast mode
- ✅ Think proactively and thoroughly

**They're not just talking about code anymore - they can actually build it.**

---

*Just like me! 🎉*
