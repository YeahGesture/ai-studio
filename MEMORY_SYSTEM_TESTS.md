# 🧠 Agent Memory System - Test Guide

## Overview
Your AI team now has human-like memory. They remember conversations, learn from experiences, and can reference past discussions naturally.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    AGENT BRAIN                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  📚 Knowledge Base (agent_materials)                   │
│  ├─ Documents, guidelines, references                  │
│  └─ Design systems, coding standards                   │
│                                                         │
│  💡 Learnings (agent_learnings)                        │
│  ├─ Preferences learned from you                       │
│  ├─ Patterns recognized                                │
│  ├─ Corrections applied                                │
│  └─ Successes reinforced                               │
│                                                         │
│  💬 Conversation History (conversations)               │
│  ├─ Full project context                               │
│  ├─ All messages in current project                    │
│  └─ References to past discussions                     │
│                                                         │
│  📁 Project Context (projects)                         │
│  ├─ Recent projects worked on                          │
│  └─ Cross-project awareness                            │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Quick Tests

### Test 1: Basic Memory (5 minutes)

**Step 1: Start a conversation**
```
User: "I'm building a fitness app. I like clean, minimal designs with lots of white space."
```

**Step 2: Continue the conversation**
```
User: "What should the home screen look like?"
```

**Expected:** Designer should reference your preference for clean, minimal designs with white space.

**Check logs:** Look for:
```
🧠 Loading full memory and conversation history...
✓ Designer responded with full context
```

---

### Test 2: Cross-Message Memory (10 minutes)

**Conversation Flow:**

```
Message 1:
User: "Let's build a todo app"
Team responds...

Message 2:
User: "The designer mentioned cards - I love that idea. Can we add animations?"
```

**Expected:**
- Engineer references the card-based design the designer suggested
- Designer expands on the card concept
- CEO ties it to the product vision

**Why this works:** All agents see the full conversation history for the project.

---

### Test 3: Learning Persistence (15 minutes)

**Day 1:**
```
User: "I prefer TypeScript over JavaScript"
Engineer: [responds]
```

**Day 2 (new conversation, same or different project):**
```
User: "How should we structure the code?"
Engineer: "I'll use TypeScript since you prefer it over JavaScript..."
```

**Expected:** Engineer remembers your preference from Day 1.

**Check database:**
```sql
SELECT * FROM agent_learnings WHERE agent_id = 3;
-- Should show a learning about TypeScript preference
```

---

### Test 4: Materials/Knowledge Base (10 minutes)

**Step 1: Give the designer reference material**
```bash
curl -X POST http://localhost:3000/api/agents/2/materials \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "Brand Guidelines",
    "content": "Primary color: #0066FF. Always use 8px spacing increments. Font: Inter.",
    "material_type": "guidelines"
  }'
```

**Step 2: Ask for design**
```
User: "Design a button for me"
```

**Expected:** Designer references the brand guidelines (blue color, 8px spacing, Inter font).

---

### Test 5: 1:1 Agent Memory (10 minutes)

**Step 1: Switch to 1:1 mode with Designer**
```
User: "I'm thinking about the color palette"
Designer: [responds with suggestions]
```

**Step 2: Continue the specific conversation**
```
User: "Tell me more about the blue you mentioned"
```

**Expected:** Designer remembers the specific blue they suggested and elaborates.

**Why this works:** The new `/api/agent-chat` endpoint maintains full project context for 1:1 conversations.

---

## Verification Checklist

### Backend Verification

1. **Check Logs**
   ```bash
   # Look for these in console:
   🧠 Running agents with FULL MEMORY for project X...
   💭 CEO thinking with memory...
   ✓ CEO responded with context
   ```

2. **Check Database**
   ```bash
   # View learnings
   curl http://localhost:3000/api/agent-memory?agentId=2 | jq '.learnings'

   # View conversation history
   curl http://localhost:3000/api/conversations?projectId=1 | jq '.conversations'
   ```

3. **Monitor Memory Loading**
   - Each agent call should load:
     - Learnings (agent_learnings)
     - Materials (agent_materials)
     - Conversation history (conversations)
     - Recent projects (projects)

### Frontend Verification

1. **Project ID Persistence**
   - Check browser console
   - projectId should persist across messages
   - Same projectId = continuous conversation

2. **Chat Mode Switching**
   - Team mode: all agents respond
   - 1:1 mode: single agent with full memory

3. **History Loading**
   - Load a previous conversation
   - Continue where you left off
   - Agent should reference past messages

---

## What Memory Looks Like

### In the Agent's System Prompt:

```
═══════════════════════════════════════
🧠 YOUR MEMORY & KNOWLEDGE BASE
═══════════════════════════════════════

## 📚 Your Knowledge Library

1. **Brand Guidelines** (guidelines)
   Primary color: #0066FF. Always use 8px spacing...

## 💡 Your Learnings & Experience

Based on your past experiences, you have learned:

1. ✓ Learned: **PREFERENCE**
   "User prefers TypeScript over JavaScript"
   Context: User said: "I prefer TypeScript over JavaScript"

2. ✓✓ Strongly learned: **SUCCESS**
   "Card-based layouts received positive feedback"
   Context: Previous response worked well

## 💬 Recent Conversations (Across All Projects)

Your recent interactions:

1. User asked about color palette, I suggested blue theme with
   dark mode...

## 📁 Recent Projects You've Worked On

1. **Fitness App**
   Building a fitness tracking application
   Status: active | Mode: guided

═══════════════════════════════════════

💭 Remember: Use this memory naturally in conversation...
```

---

## Troubleshooting

### "Agent doesn't remember past conversation"

**Check:**
1. Is projectId being passed? (Check browser console)
2. Are conversations being saved? (Check database)
3. Is useMemory=true in callAgent? (Check server logs)

**Fix:**
```typescript
// Ensure projectId is passed
const response = await callAgent(agent, prompt, [], true, projectId);
```

### "Learnings not being saved"

**Check:**
1. Is extractLearningsFromConversation() being called?
2. Are there keywords triggering learning? (prefer, like, always, etc.)
3. Check agent_learnings table

**Manual test:**
```sql
INSERT INTO agent_learnings (agent_id, learning_type, context, lesson, confidence)
VALUES (2, 'preference', 'Manual test', 'Test learning', 1.0);
```

### "Materials not showing up"

**Check:**
1. Are materials in database?
2. Is getAgentMaterials() being called in buildMemoryContext()?

**Manual test:**
```bash
curl http://localhost:3000/api/agents/2/materials | jq '.'
```

---

## Success Metrics

✅ **Memory is working when:**
1. Agent references past conversations naturally
2. Agent remembers your preferences across sessions
3. Console logs show memory loading
4. Conversations feel continuous and contextual
5. Agent says things like "As we discussed earlier..."
6. Agent builds upon previous decisions

🎯 **Your team feels human when they:**
- Remember your name and preferences
- Reference past projects and decisions
- Show growth in their thinking
- Are consistent across conversations
- Surprise you with their contextual awareness

---

## Next Steps

1. **Test the system** with the scenarios above
2. **Add materials** to give agents domain knowledge
3. **Have longer conversations** to build learning depth
4. **Monitor learnings** to see what agents are picking up
5. **Reinforce good behavior** with positive feedback

---

**Your AI team now has brains. Treat them like the team members they are!** 🧠✨
