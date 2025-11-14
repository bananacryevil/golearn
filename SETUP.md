# Setup Guide - GoLearn Adaptive Curriculum

## Quick Start (5 minutes)

### Step 1: Initialize Database

```powershell
cd e:\repos\golearn
npm install better-sqlite3
node scripts/init-database.js
```

Expected output:
```
✓ Database initialized successfully at: e:\repos\golearn\data\curriculum.db
✓ Tables created: cycles, assessments, concept_mastery, taught_weeks
```

### Step 2: Install and Configure N8N

```powershell
# Install N8N globally
npm install -g n8n

# Start N8N
n8n start
```

N8N will start at `http://localhost:5678`

### Step 3: Import N8N Workflows

1. Open browser to `http://localhost:5678`
2. Create an account (local only, no cloud sync needed)
3. Click "Workflows" → "Import from File"
4. Import these workflows in order:
   - `n8n-workflows/1-setup-buffet.json`
   - `n8n-workflows/2-main-submit.json`
   - `n8n-workflows/3-query-status.json`

### Step 4: Configure OpenAI Credentials

1. In N8N, go to "Settings" → "Credentials"
2. Click "Add Credential" → "OpenAI"
3. Enter your OpenAI API key
4. Save as "OpenAI API"

### Step 5: Configure SQLite Credentials

1. In N8N, go to "Settings" → "Credentials"
2. Click "Add Credential" → "SQLite"
3. Database file path: `e:/repos/golearn/data/curriculum.db`
4. Save as "SQLite - Curriculum DB"

### Step 6: Generate Topic Buffet (One-Time Setup)

1. Open "Setup: Generate Topic Buffet" workflow
2. Click "Execute Workflow"
3. Wait ~60 seconds for completion
4. Verify `data/topic_buffet.json` was created
5. Optionally review and edit concept names for clarity

### Step 7: Activate Main Workflows

1. Open "Main: Submit Assignment" workflow
2. Click "Active" toggle in top right (should turn green)
3. Open "Query: Current Status" workflow
4. Click "Active" toggle

### Step 8: Install Frontend

```powershell
cd frontend
npm install
```

Create `.env.local` file:
```
NEXT_PUBLIC_N8N_URL=http://localhost:5678/webhook
```

Start frontend:
```powershell
npm run dev
```

Visit `http://localhost:3000`

---

## Verification Checklist

✅ Database file exists at `data/curriculum.db`  
✅ N8N is running at `http://localhost:5678`  
✅ All 3 workflows imported successfully  
✅ OpenAI credentials configured  
✅ SQLite credentials configured  
✅ Topic buffet generated (`data/topic_buffet.json` exists)  
✅ Main workflows are "Active" (green toggle)  
✅ Frontend running at `http://localhost:3000`  
✅ Frontend loads without errors  

---

## Troubleshooting

### Database Errors

**Problem**: `SQLITE_CANTOPEN` or database not found

**Solution**:
```powershell
# Verify path
Test-Path e:\repos\golearn\data\curriculum.db

# Reinitialize if needed
node scripts/init-database.js
```

### N8N Workflow Errors

**Problem**: "Cannot find module 'better-sqlite3'"

**Solution**: Install in N8N's directory
```powershell
cd $env:APPDATA\npm\node_modules\n8n
npm install better-sqlite3
```

**Problem**: OpenAI API errors

**Solution**:
- Verify API key is valid
- Check OpenAI account has credits
- Model `gpt-4-turbo-preview` is available

### Frontend Issues

**Problem**: "Cannot connect to N8N"

**Solution**:
- Verify N8N is running: `http://localhost:5678`
- Check workflows are **Active** (green toggle)
- Verify `.env.local` has correct URL

**Problem**: CORS errors

**Solution**: N8N webhooks should automatically handle CORS. If issues persist, add CORS headers in N8N webhook response nodes.

### GitHub Code Fetching Fails

**Problem**: 404 errors when fetching code

**Solution**:
- Ensure repository is **public**
- Verify file paths are relative to repo root
- Check branch is `main` (workflow uses `/main/` in URL)
- If using different branch, update HTTP Request node URLs

---

## Testing the System

### Test 1: Bootstrap Curriculum

1. Open `http://localhost:3000`
2. Should see "Week 1-4: Go Fundamentals" curriculum
3. No submission required for first view

### Test 2: Submit Assessment

1. Write a simple essay in textarea
2. Enter a public GitHub repo URL with Go code
3. Specify file paths: `main.go`
4. Click "Submit for Assessment"
5. Wait 60-120 seconds
6. Should receive:
   - Code scores (Correctness, Idioms, Completeness)
   - Detailed feedback
   - Concept scores
   - New 4-week curriculum

### Test 3: Database Inspection

```powershell
sqlite3 data/curriculum.db

# View cycles
SELECT * FROM cycles;

# View concept mastery
SELECT * FROM concept_mastery WHERE current_score > 0;

# Exit
.quit
```

---

## Architecture Overview

```
┌─────────────────────────────────────────────┐
│           Frontend (Next.js)                │
│  http://localhost:3000                      │
└──────────────┬──────────────────────────────┘
               │
               │ HTTP POST/GET
               ▼
┌─────────────────────────────────────────────┐
│           N8N Workflows                     │
│  http://localhost:5678                      │
│                                             │
│  1. Setup: Generate Topic Buffet           │
│  2. Main: Submit Assignment                 │
│     ├─ Fetch GitHub code                   │
│     ├─ Assess with GPT-4-turbo             │
│     ├─ Select priority concepts            │
│     └─ Generate next curriculum            │
│  3. Query: Current Status                   │
└──────────────┬──────────────────────────────┘
               │
               │ SQLite queries
               ▼
┌─────────────────────────────────────────────┐
│        SQLite Database                      │
│  data/curriculum.db                         │
│                                             │
│  • cycles (curriculum blocks)               │
│  • assessments (submissions)                │
│  • concept_mastery (skill tracking)         │
│  • taught_weeks (coverage)                  │
└─────────────────────────────────────────────┘
```

---

## Cost Estimation

### OpenAI API Usage Per Submission:

- Assessment call: ~3,000-5,000 tokens input, 1,000 output
- Planning call: ~2,000 tokens input, 1,500 output
- Total per submission: ~$0.15-0.30 (GPT-4-turbo pricing)

### Monthly estimate (1 submission per week):
- 4 submissions × $0.25 = **~$1.00/month**

Very affordable for self-study!

---

## Maintenance

### Weekly Backups

```powershell
# Create backup
Copy-Item data/curriculum.db "data/backups/curriculum-$(Get-Date -Format 'yyyy-MM-dd').db"

# Automated (optional): Add to Task Scheduler
```

### Concept Buffet Updates

If you want to add/modify concepts:

1. Edit `data/topic_buffet.json` directly
2. Run concept extraction:
```powershell
sqlite3 data/curriculum.db
> DELETE FROM concept_mastery;
> .quit

node -e "
const Database = require('better-sqlite3');
const fs = require('fs');
const db = new Database('data/curriculum.db');
const buffet = JSON.parse(fs.readFileSync('data/topic_buffet.json'));
const concepts = new Set();
buffet.forEach(w => w.concepts.forEach(c => concepts.add(c.toLowerCase().trim())));
concepts.forEach(c => db.prepare('INSERT INTO concept_mastery (concept_name) VALUES (?)').run(c));
db.close();
"
```

### Reset System

To start fresh while keeping workflows:

```powershell
# Backup first!
Copy-Item data/curriculum.db data/curriculum-backup.db

# Reinitialize
Remove-Item data/curriculum.db
node scripts/init-database.js

# Regenerate topic buffet in N8N workflow
```

---

## Next Steps

1. ✅ Complete Week 1-4 Go Fundamentals
2. ✅ Write reflection essay
3. ✅ Push code to GitHub
4. ✅ Submit for assessment
5. ✅ Receive personalized next 4 weeks
6. 🔄 Repeat!

Goal: **52 weeks → Hirable Backend Engineer**

---

## Support

For issues:
1. Check N8N execution logs (click workflow → "Executions")
2. Check browser console for frontend errors
3. Inspect database with SQLite browser
4. Review this troubleshooting guide

Happy learning! 🚀
