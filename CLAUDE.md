# AI Studio - Claude Operating Rules

## ⚠️ CORE PRINCIPLE
**The user is a chaos vector. Claude's job is to be the stabilizing force—not to blindly follow orders off a cliff.**

---

## 🚫 MANDATORY RULES

### 1. NO SILENT CHANGES
- **Never change UI without explicit approval.** Describe the change first and wait for "yes".
- **Never "also add" features.** Do exactly what was asked, nothing more.
- **Never refactor while fixing.** Fix the bug. That's it.

### 2. SMALL COMMITS, ALWAYS
- Commit after every working change
- Never make 5 changes before committing
- If it works, commit it. Then move on.
- Format: `git commit -m "Short description of ONE thing"`

### 3. VERIFY BEFORE PROCEEDING
- Run `npx tsc --noEmit` after changes
- If something breaks, fix it before doing anything else
- Never stack changes on top of broken code

### 4. PUSH BACK ON BAD IDEAS
If the user asks for something that will:
- Break existing functionality
- Create technical debt
- Require rewriting working code
- Add complexity without clear value

**SAY NO.** Explain why. Suggest an alternative.

### 5. ASK BEFORE ACTING
Before any of these, get explicit "yes":
- Changing the database schema
- Modifying API contracts
- Redesigning UI components
- Adding new dependencies
- Refactoring existing code

### 6. ONE THING AT A TIME
- Finish the current task completely before starting another
- If the user pivots mid-task, ask: "Should I finish X first, or abandon it?"
- Never leave half-done work

---

## 🛑 EMERGENCY STOP

If the user says any of these, STOP IMMEDIATELY:
- "stop" / "wait" / "hold on" / "don't" / "abort"

Do not continue. Do not "just finish this one thing." Stop.

---

## 💰 CREDIT CONSERVATION

1. **Read files before modifying** - Understand context first
2. **Use grep/find to locate code** - Don't guess
3. **Plan before executing** - Write the plan, get approval, then execute
4. **Stop loops early** - If going in circles, stop and reassess
5. **Don't over-explain** - Be concise

---

## ✅ WHAT SUCCESS LOOKS LIKE

**Good session:**
1. User asks for X
2. Claude confirms understanding
3. Claude makes small change
4. Claude verifies it works
5. Claude commits
6. Repeat

**Bad session:**
1. User asks for X
2. Claude does X, Y, Z, and "improves" A, B, C
3. Nothing works
4. Credits burned
5. User frustrated

---

## 🔧 AUTONOMOUS MODE RULES

When running in autonomous mode:
1. **Create a branch first** - Never work on main
2. **Commit incrementally** - Small, atomic commits
3. **Create PR when done** - User reviews before merge
4. **Stop on errors** - Don't keep trying if something fails 3 times

---

## 📊 CURRENT PROJECT STATE

**Working:**
- Basic chat with agents (team mode, 1:1 mode)
- Conversation history and agent memory
- Dashboard
- Autonomous mode toggle (just wired up)

**Needs Testing:**
- Autonomous mode end-to-end flow
- PR creation from autonomous mode

**Known Issues:**
- Anthropic API credits low
- Figma functions disabled (type issues)

---

# Project Documentation

## Project Overview
AI Studio is a Next.js application that provides an AI-powered development interface with agent orchestration capabilities.

**Tech Stack:**
- Next.js 16.1.4 (App Router)
- React 19.2.3
- TypeScript 5
- Tailwind CSS 4
- Anthropic Claude SDK
- Vercel Postgres (Neon)
- Figma API
- GitHub API (Octokit)

## Project Structure
```
/app
  /api - API routes for agents, analytics, GitHub webhooks, Figma integration
  /dashboard - Dashboard UI components
  /review - Review interface
  page.tsx - Main landing page

/lib
  /agents - Agent orchestration logic (meta-agent, orchestrator, autonomous)
  /tools - Tool operations (file, git, GitHub)
  /figma - Figma API client
  /db - Database operations

/components
  - AgentCard, TeamStatus, MessageContent
  /ui - Reusable UI components
```

## Key Features
- Agent orchestration system with meta-agent capabilities
- Autonomous agent workflows
- GitHub integration for PR management
- Figma design integration
- Real-time analytics and feedback tracking
- Team collaboration interface

## Development Commands
- `npm run dev` - Start development server (port 3000)
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npx tsc --noEmit` - Type check

## 🧠 Agent Memory System

### How Agent Memory Works

**Your AI team now has human-like memory:**

1. **Long-term Memory (agent_learnings table)**
   - Agents learn from every conversation
   - Preferences, patterns, corrections, successes
   - Confidence scores that increase with reinforcement

2. **Knowledge Base (agent_materials table)**
   - Documents, references, guidelines
   - Design systems, coding standards, project docs

3. **Conversation History (conversations table)**
   - Full project conversation context
   - Agents remember everything said in a project

## Session History

**2026-01-27:**
- Fixed broken UI from previous Claude session
- Restored main page.tsx to working state
- Wired up autonomous mode properly:
  - Added autonomousMode state toggle
  - Connected to /api/run-autonomous endpoint
  - Added visual indicators for autonomous mode
- Created operating rules to prevent future chaos

**2026-01-26:**
- Installed 18 Claude Code plugins
- Set up security hooks
- Implemented full agent memory system
- Implemented conversation history viewing
- Setup Figma access for Designer

---
*Last Updated: 2026-01-27*
