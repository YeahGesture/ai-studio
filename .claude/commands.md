# AI Studio - Custom Commands Reference

## Quick API Testing Commands

### Check Dev Server Status
```bash
lsof -ti:3000 && echo 'Dev server running on port 3000' || echo 'Dev server not running'
```

### Test Agents API
```bash
curl -s http://localhost:3000/api/agents | jq '.'
```

### Check Database Connection
```bash
psql "$DATABASE_URL" -c 'SELECT version();' -c '\dt'
```

### Test Specific API Route
```bash
# Replace {route} with the API endpoint and {data} with JSON payload
curl -X POST http://localhost:3000/api/{route} \
  -H 'Content-Type: application/json' \
  -d '{data}'
```

### Examples:

**Test GitHub Webhook:**
```bash
curl -X POST http://localhost:3000/api/github-webhook \
  -H 'Content-Type: application/json' \
  -d '{"action":"opened","pull_request":{"number":123}}'
```

**Check Agent Memory:**
```bash
curl -s http://localhost:3000/api/agent-memory | jq '.'
```

**Check Analytics:**
```bash
curl -s http://localhost:3000/api/analytics | jq '.'
```

## Git Workflow with Hooks

When you use Claude Code to commit, the hooks will automatically:
1. Check for sensitive files before git add
2. Run TypeScript type check before git commit

**Use the /commit skill for enhanced commits:**
```
/commit
```

## Project Management

**Update this CLAUDE.md file:**
```
/claude-md
```

**Get security review:**
```
/security
```

**Frontend design help:**
```
/frontend
```

---
*You can ask Claude to run any of these commands for you!*
