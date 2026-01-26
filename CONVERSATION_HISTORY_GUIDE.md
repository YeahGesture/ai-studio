# 📝 Conversation History Feature Guide

## Overview

Your AI team now has **full conversation history viewing** at both the team and 1:1 levels. When you click into a 1:1 chat or team meeting, past conversations automatically load and are visible.

## Features

### 🎯 **Automatic History Loading**

**Team Mode:**
- Click "Team Meeting" → automatically loads your most recent team conversation
- See the full history of all team discussions
- Continue where you left off

**1:1 Mode (Individual Agents):**
- Click an agent (CEO, Designer, Engineer) → automatically loads your most recent conversation with them
- See all past 1:1 conversations with that specific agent
- They remember everything from those conversations

### 👁️ **Visual Indicators**

**Conversation Continuity Badge:**
```
🕒 Continuing from Jan 26, 2026
```
- Appears at the top of the chat when loading a past conversation
- Shows you're continuing an existing conversation, not starting fresh
- Displays the date of the first message in the current conversation

**New Conversation Button:**
```
[+] Button in header
```
- Only appears when you have an active conversation
- Click to start completely fresh
- Clears the current chat and starts a new project

### 📚 **History Tab**

**Features:**
- View all past conversations
- Separate histories for team vs 1:1 modes
- Shows message count and last message preview
- Click any conversation to load it

**Team Mode History:**
- Shows all team meeting conversations
- Includes all messages from all agents

**1:1 Mode History:**
- Shows only conversations with the selected agent
- Header shows agent icon and name
- Counter badge shows number of conversations

## How It Works

### Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  CONVERSATION HISTORY                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  1. Click Agent/Team                                    │
│      ↓                                                   │
│  2. Frontend calls /api/agent-conversations             │
│     (or /api/conversations for team)                    │
│      ↓                                                   │
│  3. Backend queries database for past conversations     │
│      ↓                                                   │
│  4. Returns projects and most recent conversation       │
│      ↓                                                   │
│  5. Frontend loads most recent conversation             │
│      ↓                                                   │
│  6. Messages appear with continuity indicator           │
│      ↓                                                   │
│  7. You continue the conversation                       │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### New Endpoints

**`/api/agent-conversations`**
- GET endpoint
- Query param: `?agentName=Lead Designer`
- Returns:
  - All projects where this agent participated
  - Most recent project ID
  - Message counts and previews

**Example:**
```bash
curl http://localhost:3000/api/agent-conversations?agentName=Lead%20Designer
```

**Response:**
```json
{
  "success": true,
  "projects": [
    {
      "id": 123,
      "title": "Fitness App Design",
      "message_count": 15,
      "last_message": "I'll use a card-based layout...",
      "last_message_at": "2026-01-26T10:30:00Z"
    }
  ],
  "mostRecentProjectId": 123,
  "agentName": "Lead Designer"
}
```

## User Experience Flow

### Scenario 1: Returning to Designer

**Step 1: Open the app**
```
[Your app opens to main screen]
```

**Step 2: Click hamburger menu → Select "Lead Designer"**
```
🎨 Lead Designer
```

**Step 3: Past conversation automatically loads**
```
🕒 Continuing from Jan 26, 2026

[All previous messages appear]

User: "I'm thinking about the color palette"
Designer: "I suggest a blue theme with..."
User: "I like that!"
Designer: "Great! Let me elaborate on..."
```

**Step 4: You continue naturally**
```
You: "What about the buttons?"
Designer: "Building on the blue theme we discussed,
           let me suggest button styles..."
```

### Scenario 2: Starting Fresh with Same Agent

**Step 1: Currently in conversation with Designer**
```
[Messages visible from previous conversation]
```

**Step 2: Click [+] New Conversation button**
```
[Messages clear]
[Fresh start]
```

**Step 3: Start new topic**
```
You: "Let's design a completely different app"
Designer: [Starts fresh but still has learnings from past]
```

### Scenario 3: Viewing All Past Conversations

**Step 1: Click hamburger menu**

**Step 2: Click "History" tab**
```
┌─────────────────────────────────────────┐
│  Switch  |  History [3]                 │
├─────────────────────────────────────────┤
│  🎨 Lead Designer Conversations         │
│  3 conversations                        │
├─────────────────────────────────────────┤
│  Fitness App Design                     │
│  15 messages · 2 hours ago             │
│  "I'll use a card-based layout..."     │
├─────────────────────────────────────────┤
│  E-commerce Site                        │
│  8 messages · Yesterday                │
│  "Let's focus on minimalism..."        │
├─────────────────────────────────────────┤
│  Portfolio Redesign                     │
│  12 messages · 3 days ago              │
│  "I'm thinking modern and bold..."     │
└─────────────────────────────────────────┘
```

**Step 3: Click any conversation to load it**

## Technical Details

### Database Queries

**Agent-Specific Conversations:**
```sql
SELECT DISTINCT p.id, p.title, p.description,
  COUNT(*) as message_count,
  MAX(c.created_at) as last_message_at
FROM projects p
JOIN conversations c ON c.project_id = p.id
WHERE c.from_agent_id = 2 OR c.to_agent_id = 2  -- Designer
GROUP BY p.id
ORDER BY last_message_at DESC
```

**Load Conversation Messages:**
```sql
SELECT c.*, a.name as agent_name
FROM conversations c
LEFT JOIN agents a ON c.from_agent_id = a.id
WHERE c.project_id = 123
ORDER BY c.created_at ASC
```

### Frontend State Management

**Key State Variables:**
```typescript
const [projectId, setProjectId] = useState<number | null>(null);
const [conversationLoaded, setConversationLoaded] = useState(false);
const [currentAgentProjects, setCurrentAgentProjects] = useState<HistoryProject[]>([]);
const [chatMode, setChatMode] = useState<ChatMode>('team');
```

**Chat Mode Change Flow:**
```typescript
handleChatModeChange('designer')
  → loadAgentConversations('Lead Designer')
  → fetch /api/agent-conversations
  → loadProjectConversation(mostRecentProjectId)
  → fetch /api/conversations?projectId=123
  → setMessages(loadedMessages)
  → setConversationLoaded(true)
```

## Benefits

### For You:
✅ Never lose context when switching between agents
✅ See exactly what was discussed before
✅ Can reference past decisions easily
✅ Clear visual feedback about conversation state

### For Your Agents:
✅ Full access to conversation history (already implemented in memory system)
✅ Can reference "what we discussed earlier"
✅ Maintain consistency across sessions
✅ Build upon previous decisions

## Examples

### Example 1: Multi-Day Design Project

**Day 1:**
```
You → Designer: "I want to build a fitness app"
Designer: "Great! Let's start with the color scheme..."
[Discuss colors, layout, style]
```

**Day 2 (next morning):**
```
[Click Designer]
🕒 Continuing from Jan 26, 2026

[All previous messages visible]

You: "Can we adjust the colors we chose?"
Designer: "Of course! Yesterday we decided on blue (#0066FF)
           as the primary. What would you like to change?"
```

### Example 2: Switching Between Agents

```
[Talking to Designer about UI]
Designer: "I'll use a card-based layout..."

[Switch to Engineer]
You: "How should we implement the design?"
Engineer: "I can see from the project history that
          the designer suggested cards. I'll use..."

[Switch back to Designer]
🕒 Continuing from earlier today
[Right back where you left off]
```

## Troubleshooting

### "My history isn't showing"

**Check:**
1. Are you clicking the correct tab? (History tab, not Switch tab)
2. Have you had conversations before?
3. Is the dev server running?

**Fix:**
```bash
# Check if conversations exist
curl http://localhost:3000/api/conversations | jq '.projects | length'

# Check agent-specific
curl "http://localhost:3000/api/agent-conversations?agentName=Lead%20Designer" | jq '.'
```

### "Conversation doesn't load automatically"

**Check:**
1. Is projectId being set? (Check browser console)
2. Is handleChatModeChange() being called?

**Fix:**
```typescript
// Manually trigger load
await handleChatModeChange('designer');
```

### "I want to start fresh but history keeps loading"

**Solution:**
Click the [+] New Conversation button in the header. This clears the current conversation and starts a new project.

## Best Practices

1. **Use History Tab to Review:**
   - Before starting a new phase of a project
   - To recall what was discussed weeks ago
   - To show clients what was decided

2. **Start Fresh When Appropriate:**
   - Completely different project
   - Different design direction
   - Want a clean slate

3. **Let Agents Remember:**
   - Don't repeat previous context
   - Trust they remember
   - Reference past discussions naturally

4. **Review Past Conversations:**
   - Check what worked well
   - See patterns in your preferences
   - Understand agent thinking evolution

## What's Next

Possible future enhancements:
- Search within conversation history
- Export conversations as PDF
- Tag/categorize conversations
- Archive old conversations
- Share conversations with team members
- Conversation analytics (most discussed topics, etc.)

---

**Your team now has perfect memory AND you can see it all!** 🧠📝✨
