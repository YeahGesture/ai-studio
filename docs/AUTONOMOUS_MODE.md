# Autonomous Coding Mode Guide

## 🚀 Overview

Your AI agents can now **write actual code** and create pull requests for you to review. No more just chatting - they build real features autonomously!

## 👥 Your Team

You now have 4 agents:

1. **CEO** - Plans the project, breaks down tasks, coordinates the team
2. **Lead Designer** - Creates UI components, writes styling, designs layouts
3. **Frontend Engineer** - Implements React components, client-side logic, interactions
4. **Backend Engineer** - Builds API routes, database queries, server-side logic

## 🎯 How It Works

### The Autonomous Workflow

```
You: "Build a user authentication system"
  ↓
CEO: Reads existing code, plans architecture
  ↓
Designer: Creates login/signup UI components
  ↓
Frontend Engineer: Implements form logic, validation
  ↓
Backend Engineer: Creates auth API, database tables
  ↓
System: Creates branch "ai-studio/project-X/user-auth"
System: Commits all changes
System: Pushes to GitHub
System: Opens PR with full description
  ↓
You: Review PR → Approve or Request Changes
  ↓
Merge: Code is now in your codebase
  ↓
Agents Learn: They improve from your feedback
```

## 🛠️ Using Autonomous Mode

### Option 1: Dashboard (Recommended)

1. Go to **Dashboard** → **Work Queue** (Tab 4)
2. Fill in the task form:
   - **Title**: "User authentication"
   - **Description**: "I need a login page with email/password, JWT tokens, and a protected dashboard"
   - **Priority**: Medium
   - **Autonomous Mode**: ✅ ON (default)
3. Click "🚀 Start Autonomous Build"
4. Wait for agents to work (you'll see console logs)
5. PR opens automatically - review and merge!

### Option 2: API Call

```bash
curl -X POST https://ai-studio-gilt-one.vercel.app/api/run-autonomous \
  -H "Content-Type: application/json" \
  -d '{
    "title": "User authentication",
    "description": "Build a complete auth system with login, signup, and JWT tokens"
  }'
```

**Response:**
```json
{
  "success": true,
  "pr_url": "https://github.com/YeahGesture/ai-studio/pull/123",
  "pr_number": 123,
  "changes": [
    "app/login/page.tsx",
    "app/api/auth/route.ts",
    "components/LoginForm.tsx",
    "lib/auth/jwt.ts"
  ],
  "message": "Agents completed the work and created a PR for review!"
}
```

## 🔧 What Agents Can Do

### Tools Available to Agents

1. **read_file(path)**
   - Read any file in the codebase
   - Understand existing patterns
   - Example: `read_file("app/page.tsx")`

2. **write_file(path, content)**
   - Create new files
   - Modify existing files
   - Example: `write_file("components/Button.tsx", "...")`

3. **list_files(directory)**
   - Explore codebase structure
   - Find where to add new files
   - Example: `list_files("app/api")`

### Safe Directories

Agents can only operate in:
- `app/` - Next.js App Router
- `components/` - React components
- `lib/` - Utilities and libraries
- `styles/` - CSS and styling
- `public/` - Static assets
- `docs/` - Documentation

### Blocked Operations

Agents **CANNOT**:
- Access `.env` files
- Modify `node_modules`
- Touch `.git` directly
- Edit `package-lock.json`
- Read sensitive files

## 📋 PR Format

When agents create a PR, it includes:

```markdown
## 🤖 AI Studio Autonomous PR

**Project**: User authentication system

## 📝 Changes Made

### CEO
Planned a secure authentication flow with JWT tokens...

### Lead Designer
Created LoginForm and SignupForm components with validation UI...

### Frontend Engineer
Implemented form handling, validation logic, and auth state...

### Backend Engineer
Built /api/auth endpoints, JWT generation, and database tables...

## 📂 Files Changed

- `app/login/page.tsx`
- `app/api/auth/route.ts`
- `components/LoginForm.tsx`
- `lib/auth/jwt.ts`

## ✅ Review Checklist

- [ ] Code quality meets standards
- [ ] No security vulnerabilities
- [ ] Changes match requirements
- [ ] Ready to merge
```

## 🎨 Agent Capabilities

### CEO (Strategic Planner)
- Reads existing architecture
- Plans file structure
- Breaks down complex tasks
- Coordinates other agents

### Lead Designer (UI/UX)
- Reads design system
- Creates React components
- Writes Tailwind CSS
- Ensures responsive design

### Frontend Engineer (Client-Side)
- Implements React hooks
- Handles form logic
- Manages client state
- Adds TypeScript types

### Backend Engineer (Server-Side)
- Creates API routes
- Writes database queries
- Handles authentication
- Adds server-side validation

## 🔐 Safety Features

### 1. PR Review Required
- **All changes go through PRs**
- Never commit directly to main
- You approve before merge
- Full visibility into what was built

### 2. Path Validation
- Can't access sensitive files
- Limited to safe directories
- Blocks system files
- Prevents destructive operations

### 3. Git Safety
- Unique branch per project
- Clean commit messages
- Attribution to Claude
- Easy to rollback

### 4. Error Handling
- If agents fail, you get detailed errors
- No partial commits
- Changes rolled back on failure
- Logs available in Vercel

## 🧪 Testing Autonomous Mode

### Quick Test Project

Try this simple task to see it in action:

```
Title: Add a dark mode toggle

Description: Add a dark mode toggle button to the header
that switches between light and dark themes. Store the
preference in localStorage and apply it on page load.
```

**Expected Result:**
- Designer creates toggle component
- Frontend Engineer adds state management
- Backend Engineer (optional) creates preference API
- PR opened with working dark mode

### More Complex Project

```
Title: Build a blog system

Description: Create a blog with a list page showing all posts,
individual post pages, markdown rendering, and an admin page
to create/edit posts. Use Vercel Postgres for storage.
```

**Expected Result:**
- CEO plans the architecture
- Designer creates blog UI components
- Frontend Engineer builds post rendering
- Backend Engineer creates CRUD APIs
- PR with full blog system

## 📊 Monitoring Progress

### During Execution

Watch Vercel logs:
```bash
vercel logs --follow
```

You'll see:
```
🚀 Starting autonomous mode for project 5
📁 Created branch: ai-studio/project-5/dark-mode
👔 CEO planning...
✅ CEO completed with 3 tool uses
🎨 Designer working...
✅ Designer completed with 5 tool uses
💻 Frontend Engineer coding...
✅ Frontend Engineer completed with 4 tool uses
⚙️ Backend Engineer coding...
✅ Backend Engineer completed with 2 tool uses
📝 Modified 6 files
✅ Changes committed
✅ Branch pushed
✅ PR created: https://github.com/.../pull/123
```

### After Completion

1. **Check PR Review** tab in dashboard
2. **View the PR** on GitHub
3. **Review changes** file by file
4. **Approve or Request Changes**
5. **Merge when ready**

## 🔄 Learning From Feedback

### After You Review

1. **Approve PR** → Agents learn this approach works
2. **Request Changes** → Agents learn what needs improvement
3. **Add Comments** → Specific feedback becomes learnings
4. **Merge** → Success pattern reinforced

### Automatic Learning

- Every PR review creates agent learnings
- High-confidence patterns appear in future work
- Agents reference past successes
- Mistakes are avoided going forward

### View Learnings

Dashboard → Agent Management → Learning History

Each agent shows:
- Success patterns
- Corrections needed
- User preferences
- Confidence levels

## 💡 Tips for Best Results

### 1. Be Specific in Descriptions
**Bad**: "Make a form"
**Good**: "Create a contact form with name, email, message fields, validation, and a submit button that posts to /api/contact"

### 2. Mention Tech Stack
**Good**: "Use React Hook Form for validation, Zod for schemas, and Tailwind for styling"

### 3. Reference Existing Code
**Good**: "Follow the same pattern as the login page in app/login/page.tsx"

### 4. Set Clear Success Criteria
**Good**: "Should work on mobile, have loading states, and show error messages"

### 5. Start Small
- First project: Simple component
- Second project: Page with API
- Third project: Full feature

## ⚠️ Current Limitations

### What Agents Can't Do (Yet)

- Run tests automatically (coming soon)
- Deploy to production (you control this)
- Modify package.json (install deps manually)
- Access external APIs during build
- Run complex build scripts

### Best Suited For

✅ New features and pages
✅ UI components
✅ API endpoints
✅ Database queries
✅ Refactoring existing code
✅ Adding functionality

❌ Complex migrations
❌ Third-party integrations
❌ Infrastructure changes
❌ Security-sensitive code (review carefully)

## 🚀 Quick Start Checklist

- [ ] Go to Dashboard → Work Queue
- [ ] Ensure "Autonomous Mode" is ON
- [ ] Enter a clear project description
- [ ] Click "🚀 Start Autonomous Build"
- [ ] Wait for PR to be created
- [ ] Review the PR on GitHub
- [ ] Approve and merge
- [ ] Watch agents learn from your feedback

## 🎓 Example Projects

### 1. Todo List
```
Create a todo list with add, complete, and delete functionality.
Use client-side state and localStorage for persistence.
```

### 2. Settings Page
```
Build a settings page where users can update their profile,
change password, and manage notifications. Include form validation.
```

### 3. Dashboard Analytics
```
Create an analytics dashboard with charts showing user growth,
revenue trends, and active users. Use recharts for visualizations.
```

### 4. API Rate Limiting
```
Add rate limiting to all API routes. Track requests per IP address
and return 429 when limits are exceeded. Store in Redis or database.
```

---

**Ready to build?** Head to the Dashboard and start your first autonomous project! 🎉
