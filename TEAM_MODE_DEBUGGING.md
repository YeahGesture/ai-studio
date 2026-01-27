# Team Mode Not Executing - Debugging Guide

## What You Experienced

You asked the team to change the background color, but nothing happened.

## Most Likely Cause: No Mode Selected (Chat Mode)

If you didn't explicitly select 🎯 Manual or 🚀 Autonomous mode, the team defaults to **chat mode** (read-only). They will discuss and suggest changes but NOT execute them.

## How to Verify What Happened

### 1. Check the Browser Console

**Open Console:**
- Right-click anywhere on the page
- Click "Inspect" or "Inspect Element"
- Click the "Console" tab

**Look for these messages:**

**If in Chat Mode (read-only):**
```
💬 Team responses received (read-only chat mode)
ℹ️ Agents can read files and suggest changes, but cannot write files
💡 Select Manual or Autonomous mode to let agents actually build things
```
→ **This means:** Team only discussed, didn't execute

**If in Manual Mode (execution):**
```
🚀 Team in manual mode - can write files
```
→ **This means:** Team should execute and wait for approval

**If in Autonomous Mode (execution):**
```
🚀 Team in autonomous mode - can write files
```
→ **This means:** Team should execute immediately

### 2. Check for Alerts

**Did you see a browser alert popup?**

- ✅ "Team has prepared changes! Review at /approvals/..." → Manual mode worked
- ✅ "Team completed the work! PR created: ..." → Autonomous mode worked
- ❌ No alert → You were in chat mode

### 3. Check Git Status

**Open terminal and run:**
```bash
cd /Users/joshualong/ai-studio
git status
```

**Expected output if team executed:**
```
Changes not staged for commit:
  modified:   app/page.tsx
  modified:   app/globals.css
```

**If you see:**
```
nothing to commit, working tree clean
```
→ **Team didn't write any files (chat mode)**

## The Fix: Select a Mode First!

### Step-by-Step Guide to Execute Changes

#### Option 1: Manual Mode (Recommended for First Try)

**Step 1: Open Team Chat**
- Click "Team" at the top if not already there

**Step 2: Look for Mode Toggle**
- Scroll to the bottom, above the message input
- You should see a box with two options:
  - 🎯 Manual Mode
  - 🚀 Autonomous Mode

**Step 3: Click Manual Mode**
- The box should highlight in green
- You should see: "Current mode: 🎯 Manual (requires approval)"

**Step 4: Send Your Request**
```
"Change the background color to a darker shade of gray"
```

**Step 5: Wait for Alert**
- Browser alert will pop up: "✅ Team has prepared changes!"
- Click the link or copy the approval URL

**Step 6: Review Changes**
- Go to the approval URL: `/approvals/[id]`
- See exactly what files and colors changed
- Click "Approve & Execute"

**Step 7: Verify**
```bash
git status  # Should show modified files
```

**Step 8: Refresh Browser**
- The background color should now be changed!

#### Option 2: Autonomous Mode (Faster but No Review)

**Step 1-2:** Same as above

**Step 3: Click Autonomous Mode**
- The box should highlight in orange/yellow
- You should see: "Current mode: 🚀 Autonomous (fully automated)"

**Step 4: Send Your Request**
```
"Change the background color to a darker shade of gray"
```

**Step 5: Wait for Alert**
- Browser alert will pop up: "🎉 Team completed the work! PR created: [url]"
- Files are immediately changed

**Step 6: Verify**
```bash
git status  # Should show modified files
git diff    # See the actual changes
```

**Step 7: Refresh Browser**
- Background color should be changed!

## Visual Guide: Where Is the Mode Toggle?

```
┌─────────────────────────────────────────────────┐
│ Team Chat                                       │
│                                                 │
│ [Messages appear here]                          │
│                                                 │
│                                                 │
│ ↓ SCROLL DOWN ↓                                │
│                                                 │
│ ┌─────────────────────────────────────────┐   │
│ │ Operation Mode                          │   │
│ │                                         │   │
│ │ ┌──────────────┐  ┌──────────────┐    │   │
│ │ │ 🎯 Manual    │  │ 🚀 Autonomous│    │ ← CLICK ONE!
│ │ └──────────────┘  └──────────────┘    │   │
│ └─────────────────────────────────────────┘   │
│                                                 │
│ ┌─────────────────────────────────────────┐   │
│ │ Message team...               [Send]    │   │
│ └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

## Common Issues

### Issue 1: "I don't see the mode toggle"

**Possible causes:**
1. You're in 1:1 chat (not team chat)
2. UI didn't render properly

**Fix:**
1. Click "Team" button at the top
2. Refresh the page
3. Scroll down above the message input

### Issue 2: "I clicked a mode but team still didn't execute"

**Possible causes:**
1. Mode didn't register
2. Error in the API
3. Cost limits hit

**Debug:**
1. Check console for errors
2. Check console for "🚀 Team in [mode] mode" message
3. Check if you hit the $5/day limit:
   ```bash
   curl http://localhost:3000/api/usage-stats | jq '.'
   ```

### Issue 3: "Team discussed but didn't execute"

**Cause:** You were in chat mode (no mode selected)

**Fix:** Select Manual or Autonomous mode first, then resend your request

### Issue 4: "Alert appeared but no files changed"

**Cause (Manual Mode):** You need to approve the changes first!

**Fix:**
1. Go to the approval URL from the alert
2. Review the changes
3. Click "Approve & Execute"
4. Now files will be written

### Issue 5: "I got an error"

**Check console for:**
- "Cost limit reached" → You hit the $5/day limit
- "Anthropic API error" → API key issue
- "Database error" → Postgres connection issue

**Fix:**
```bash
# Check cost usage
curl http://localhost:3000/api/usage-stats | jq '.daily.cost'

# Check if over $5
# If so, wait until tomorrow or increase limit in lib/cost-control.ts
```

## Test Right Now

### Complete Test Flow

**1. Open browser console (F12 or Right-click → Inspect → Console)**

**2. Navigate to team chat**

**3. Select 🎯 Manual Mode**

**4. Send this exact message:**
```
"Change the main background color from #0A0A0A to #1A1A1A (slightly lighter)"
```

**5. Watch the console for:**
```
🚀 Team in manual mode - can write files
```

**6. Wait for alert:**
```
✅ Team has prepared changes!
Review at: /approvals/abc123
```

**7. Click the alert link**

**8. Review the diff showing:**
```diff
- bg-[#0A0A0A]
+ bg-[#1A1A1A]
```

**9. Click "Approve & Execute"**

**10. Verify in terminal:**
```bash
git diff app/page.tsx
```

**11. Refresh browser → See the lighter background!**

## Quick Verification Commands

```bash
# Check if dev server running
lsof -ti:3000

# Check recent API logs
npm run dev  # Look for "🚀 Team in [mode] mode" messages

# Check if files were modified
git status

# See actual changes
git diff

# Check cost usage
curl http://localhost:3000/api/usage-stats | jq '.daily'

# Check recent approvals
curl http://localhost:3000/api/approvals | jq '.'
```

## The Mode Selection Is Critical!

```
NO MODE SELECTED
↓
💬 Chat Mode (read-only)
↓
Team discusses only
↓
NO FILES CHANGED ❌

───────────────────

🎯 MANUAL MODE SELECTED
↓
Team executes
↓
Waits for approval
↓
You review & approve
↓
FILES CHANGED ✅

───────────────────

🚀 AUTONOMOUS MODE SELECTED
↓
Team executes immediately
↓
FILES CHANGED ✅
```

## Bottom Line

**If team didn't change the background:**
1. You probably didn't select a mode (were in chat mode)
2. Select 🎯 Manual or 🚀 Autonomous first
3. Then send your request again
4. Watch for the alert
5. Manual mode: approve the changes
6. Autonomous mode: changes happen automatically

**The mode selection is the key!** Without it, the team only chats.
