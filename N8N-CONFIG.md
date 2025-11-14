# N8N Workflow Configuration Guide

## Overview

The GoLearn system uses 3 N8N workflows that must be imported and configured.

---

## Workflow 1: Setup - Generate Topic Buffet

**Purpose**: One-time extraction of learning concepts from archived curriculum

**Trigger**: Manual execution

**Key Nodes**:
- Read Binary File × 4 (loads quarter JSON files)
- Merge (combines all quarters)
- Code (JavaScript to concatenate)
- OpenAI (GPT-4-turbo extracts concepts)
- Write Binary File (saves `topic_buffet.json`)
- Code (seeds database with concepts)

**Configuration Required**:

1. **File Paths**: Update if your repo location differs
   - Read Q1-Q4 nodes: `e:/repos/golearn/.archive/weeks/quarterX_weeks.json`
   - Write buffet node: `e:/repos/golearn/data/topic_buffet.json`

2. **OpenAI Credentials**: 
   - Node: "OpenAI Extract Concepts"
   - Credential: Select your OpenAI API credential
   - Model: `gpt-4-turbo-preview`
   - Temperature: 0.3

3. **Database Path**:
   - Node: "Seed Database" (Code node)
   - Update path: `e:/repos/golearn/data/curriculum.db`

**Execution**:
- Run manually once during setup
- Re-run if you modify archived curriculum
- Takes ~60 seconds
- Output: `data/topic_buffet.json` with 52 weeks × concepts

---

## Workflow 2: Main - Submit Assignment

**Purpose**: Process student submissions, assess with AI, generate next curriculum

**Trigger**: Webhook POST `/webhook/submit`

**Webhook URL**: `http://localhost:5678/webhook/submit`

**Key Nodes**:
1. Webhook (receives submission)
2. SQLite - Check Current Cycle
3. IF - Is First Cycle?
   - TRUE → Insert bootstrap curriculum
   - FALSE → Assessment pipeline
4. SQLite - Get Current Curriculum
5. Code - Extract Concepts
6. Code - Parse GitHub URL
7. HTTP Request - Fetch Code Files (loops over paths)
8. Code - Combine Code Files
9. **OpenAI - Assess Essay and Code** ⭐
10. Code - Select Priority Concepts (weighted algorithm)
11. **OpenAI - Generate Next Curriculum** ⭐
12. Code - Validate Curriculum
13. SQLite - Insert New Cycle
14. Code - Update Concept Mastery
15. Code - Build Response (with plateau alerts)
16. Respond to Webhook

**Configuration Required**:

1. **Webhook Settings**:
   - HTTP Method: POST
   - Path: `submit`
   - Enable "Respond to Webhook" at end

2. **Database Access**: Code nodes use `better-sqlite3` for direct database access:
   - Database path: `e:/repos/golearn/data/curriculum.db`

3. **OpenAI - Assess Essay and Code**:
   - Model: `gpt-4-turbo-preview`
   - Temperature: 0.4
   - Max Tokens: 2000
   - JSON Output: Enabled
   - System prompt contains explicit scoring rubric (1-5 scale)

4. **OpenAI - Generate Next Curriculum**:
   - Model: `gpt-4-turbo-preview`
   - Temperature: 0.7
   - Max Tokens: 2000
   - JSON Output: Enabled
   - Uses master prompt from prototype.txt

5. **File Paths in Code Nodes**:
   - "Read Bootstrap": `e:/repos/golearn/scripts/bootstrap-curriculum.json`
   - "Select Priority Concepts": `e:/repos/golearn/data/topic_buffet.json`
   - "Return Bootstrap": `e:/repos/golearn/scripts/bootstrap-curriculum.json`

6. **Workflow Settings**:
   - Execution Timeout: **180 seconds** (critical!)
   - Save Execution Progress: Enabled
   - Save Manual Executions: Enabled

**Testing**:
```powershell
# Test with curl
curl -X POST http://localhost:5678/webhook/submit `
  -H "Content-Type: application/json" `
  -d '{
    "cycle_number": 1,
    "essay_text": "# Test Essay\n\nI learned about Go basics.",
    "code_repo_url": "https://github.com/username/test-repo",
    "code_file_paths": "main.go",
    "submission_timestamp": "2025-11-13T10:00:00Z"
  }'
```

**Common Issues**:

❌ **Timeout**: Increase to 180s in Settings
❌ **Database errors**: Verify database file exists at `e:/repos/golearn/data/curriculum.db`
❌ **OpenAI errors**: Check API key, model availability, credits
❌ **GitHub 404**: Ensure repo is public and branch is `main`

---

## Workflow 3: Query - Current Status

**Purpose**: Load active curriculum and assessment history for frontend

**Trigger**: Webhook GET `/webhook/current`

**Webhook URL**: `http://localhost:5678/webhook/current`

**Key Nodes**:
1. Webhook (GET request)
2. SQLite - Get Active Cycle
3. SQLite - Get Recent Assessments (last 5)
4. SQLite - Get Concept Mastery (all concepts)
5. Code - Build Status Response
6. Respond to Webhook

**Configuration Required**:

1. **Webhook Settings**:
   - HTTP Method: GET
   - Path: `current`
   - Enable "Respond to Webhook" at end

2. **SQLite Credentials**: All SQLite nodes need:
   - Credential: "SQLite - Curriculum DB"
   - Database path: `e:/repos/golearn/data/curriculum.db`

3. **Workflow Settings**:
   - Execution Timeout: 30 seconds (default is fine)

**Testing**:
```powershell
# Test with curl
curl http://localhost:5678/webhook/current
```

Expected response:
```json
{
  "success": true,
  "current_curriculum": {...},
  "current_cycle": 1,
  "cycle_status": "active",
  "recent_assessments": [...],
  "concept_mastery": {...}
}
```

---

## Activation Checklist

For each workflow:

1. ✅ Import JSON file into N8N
2. ✅ Update all file paths for your system
3. ✅ Configure OpenAI credentials
4. ✅ Verify database file exists  
5. ✅ Verify webhook paths
6. ✅ Set execution timeout (180s for main workflow)
7. ✅ Toggle "Active" switch (top right, should be green)
8. ✅ Test with manual execution or curl

---

## Monitoring

### View Execution History

1. Open workflow in N8N
2. Click "Executions" tab
3. View logs, inputs, outputs for each run

### Debug Failed Executions

1. Click on failed execution
2. Expand nodes to see data flow
3. Check error messages in red nodes
4. Verify inputs were correct
5. Re-execute with fixes

### Check Webhook Status

```powershell
# List all active webhooks
curl http://localhost:5678/rest/webhooks
```

Should show:
- `POST /webhook/submit` (Main workflow)
- `GET /webhook/current` (Query workflow)

---

## Security Notes

### Local Development (Current Setup)

✅ No authentication required (localhost only)
✅ Database is local SQLite file
✅ N8N UI has basic auth

### Production Considerations (Future)

⚠️ If exposing to internet:
- Enable N8N basic auth or OAuth
- Add webhook authentication tokens
- Use HTTPS (reverse proxy with Caddy/Nginx)
- Restrict CORS to specific frontend domain
- Move database to PostgreSQL with SSL
- Rate limit webhooks
- Sanitize GitHub URLs to prevent SSRF

---

## Backup and Recovery

### Backup Workflows

1. In N8N UI, click workflow name → "..." menu
2. Select "Download"
3. Saves JSON file with all configuration

### Restore Workflow

1. Import saved JSON file
2. Reconfigure credentials (not included in export)
3. Activate workflow

### Export All Workflows

```powershell
# If N8N data is in default location
Copy-Item -Recurse $env:USERPROFILE\.n8n golearn-n8n-backup
```

---

## Performance Tuning

### Reduce OpenAI Costs

1. Lower temperature (0.3 for assessment, 0.5 for planning)
2. Reduce max tokens if responses are verbose
3. Cache topic buffet in memory (avoid regenerating)

### Speed Up Execution

1. Fetch fewer GitHub files (only essential code)
2. Reduce assessment detail if not needed
3. Use GPT-4o-mini for less critical steps (not recommended for main assessment)

### Database Optimization

SQLite is fast for single-user. If scaling:
- Add indexes (already included in schema)
- VACUUM database monthly
- Archive old assessments after 6+ months

---

## Updates and Maintenance

### Update Scoring Rubric

Edit system prompt in "Assess Essay and Code" node:
- Adjust 1-5 definitions
- Add new evaluation criteria
- Change weight of essay vs code

### Modify Concept Selection Algorithm

Edit "Select Priority Concepts" Code node:
- Change weights (currently: gaps=3, progression=2, review=1)
- Adjust sample size (currently 14 concepts)
- Add new selection criteria

### Change Curriculum Format

Edit "Generate Next Curriculum" prompt:
- Modify JSON schema requirements
- Add new fields (e.g., resources, links)
- Adjust pedagogical rules

---

## Summary

**Workflow 1**: Run once to generate topic buffet
**Workflow 2**: Must be active - handles all submissions  
**Workflow 3**: Must be active - provides current status

All workflows require:
- ✅ Correct file paths for your system
- ✅ OpenAI API credentials configured
- ✅ SQLite database file exists and is initialized
- ✅ Active state (green toggle)

Happy automating! 🤖
