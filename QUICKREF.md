# 🚀 Quick Reference Card

Daily commands and troubleshooting for the GoLearn system.

---

## Start the System

```powershell
# Terminal 1: Start N8N
n8n start

# Terminal 2: Start Frontend
cd frontend
npm run dev
```

**URLs**:
- Frontend: http://localhost:3000
- N8N: http://localhost:5678

---

## Submit Work

1. Write essay in markdown
2. Push code to public GitHub repo
3. Open http://localhost:3000
4. Fill form:
   - Essay: Reflection on what you learned
   - Repo URL: `https://github.com/username/repo`
   - Files: `main.go,handlers/api.go` (or leave as `main.go`)
5. Click "Submit for Assessment"
6. Wait 60-120 seconds
7. Review scores and new curriculum

---

## Check Database

```powershell
# Open SQLite CLI
sqlite3 data/curriculum.db

# Useful queries
SELECT * FROM cycles ORDER BY id DESC LIMIT 5;
SELECT concept_name, current_score, times_seen FROM concept_mastery WHERE current_score > 0;
SELECT * FROM assessments ORDER BY id DESC LIMIT 1;

# Exit
.quit
```

---

## Backup Database

```powershell
# Manual backup
Copy-Item data/curriculum.db "data/backups/curriculum-$(Get-Date -Format 'yyyy-MM-dd').db"

# Verify backup
Test-Path data/backups/*.db
```

---

## View N8N Logs

1. Open http://localhost:5678
2. Click "Executions" in left sidebar
3. Click on any execution to see details
4. Expand nodes to see data flow
5. Red nodes = errors, green = success

---

## Common Issues

### "Cannot connect to N8N"

```powershell
# Check if N8N is running
Get-Process n8n

# Restart N8N
# Press Ctrl+C in N8N terminal
n8n start
```

### "Workflows not active"

1. Open http://localhost:5678
2. Click workflow name
3. Toggle "Active" switch (should be green)

### "GitHub 404 error"

- Ensure repo is **public**
- Verify file paths are correct
- Check branch is `main` (not `master`)

### "OpenAI API error"

- Check API key is valid
- Verify account has credits
- Test at https://platform.openai.com

### Frontend won't start

```powershell
cd frontend

# Reinstall dependencies
Remove-Item -Recurse node_modules
npm install

# Check .env.local exists
Test-Path .env.local

# If not, create it
"NEXT_PUBLIC_N8N_URL=http://localhost:5678/webhook" | Out-File .env.local
```

---

## Reset System

### Reset database only (keep workflows)

```powershell
# Backup first!
Copy-Item data/curriculum.db data/curriculum-backup.db

# Reinitialize
Remove-Item data/curriculum.db
node scripts/init-database.js

# Regenerate topic buffet
# Open N8N → Run "Setup: Generate Topic Buffet"
```

### Full reset (start from scratch)

```powershell
# Backup everything
Copy-Item -Recurse data data-backup-$(Get-Date -Format 'yyyy-MM-dd')

# Clear database
Remove-Item data/curriculum.db
Remove-Item data/topic_buffet.json

# Reinitialize
node scripts/init-database.js

# In N8N:
# 1. Run "Setup: Generate Topic Buffet"
# 2. Verify workflows are active
```

---

## Update Prompts

1. Edit prompt in N8N workflow node
2. Click "Save" in N8N
3. Test with sample submission
4. Document change in PROMPTS.md

---

## Check API Costs

1. Visit https://platform.openai.com/usage
2. View by day/month
3. Typical: ~$0.25 per submission

---

## Keyboard Shortcuts (Frontend)

- `Ctrl+Enter`: Submit form (when textarea focused)
- `F5`: Refresh page (reload current curriculum)
- `Ctrl+Shift+I`: Open browser DevTools (for debugging)

---

## Status Codes

### HTTP Response Codes

- `200`: Success
- `500`: Server error (check N8N logs)
- `404`: Workflow not found (check if active)

### Assessment Scores

- `1-2`: ❌ Needs significant work
- `3`: ⚠️ Adequate, room for improvement
- `4-5`: ✅ Good to excellent

---

## Environment Variables

### Frontend (.env.local)

```env
NEXT_PUBLIC_N8N_URL=http://localhost:5678/webhook
```

### N8N (set in shell or N8N settings)

```env
OPENAI_API_KEY=sk-...
N8N_BASIC_AUTH_ACTIVE=false
N8N_HOST=localhost
N8N_PORT=5678
```

---

## File Locations

| File | Location | Purpose |
|------|----------|---------|
| Database | `data/curriculum.db` | SQLite DB |
| Topic Buffet | `data/topic_buffet.json` | Concept inventory |
| Backups | `data/backups/` | DB backups |
| Workflows | `n8n-workflows/*.json` | N8N exports |
| Bootstrap | `scripts/bootstrap-curriculum.json` | First 4 weeks |
| Frontend | `frontend/src/app/page.tsx` | Main UI |

---

## Git Workflow

```powershell
# Commit changes
git add .
git commit -m "Update curriculum system"

# Ignore generated files
# (already in .gitignore):
# - data/*.db
# - data/topic_buffet.json
# - frontend/node_modules/
# - frontend/.next/
```

---

## Update Dependencies

```powershell
# Root
npm update

# Frontend
cd frontend
npm update

# Check for security issues
npm audit
npm audit fix
```

---

## Performance Tips

1. **Reduce OpenAI tokens**: Trim essay/code to essentials
2. **Cache results**: Don't resubmit same work
3. **Archive old data**: Delete assessments >6 months
4. **Optimize queries**: Add indexes if queries slow

---

## Support Checklist

Before asking for help:

- ✅ Check this reference card
- ✅ Review SETUP.md
- ✅ Check N8N execution logs
- ✅ Check browser console (F12)
- ✅ Verify database exists
- ✅ Confirm workflows are active
- ✅ Test OpenAI API separately

---

## Useful SQL Queries

```sql
-- View all cycles
SELECT cycle_num, status, created_at FROM cycles ORDER BY cycle_num;

-- Current cycle details
SELECT * FROM cycles WHERE status='active';

-- Concept mastery summary
SELECT 
    CASE 
        WHEN current_score = 0 THEN 'Untaught'
        WHEN current_score < 3 THEN 'Struggling'
        WHEN current_score = 3 THEN 'Adequate'
        ELSE 'Proficient'
    END as level,
    COUNT(*) as count
FROM concept_mastery
GROUP BY level;

-- Plateau concepts
SELECT concept_name, current_score, times_seen
FROM concept_mastery
WHERE times_seen >= 3 AND current_score < 3;

-- Recent assessments
SELECT 
    a.id,
    c.cycle_num,
    a.submitted_at,
    json_extract(a.assessment_json, '$.code_correctness') as correctness
FROM assessments a
JOIN cycles c ON a.cycle_id = c.id
ORDER BY a.submitted_at DESC
LIMIT 10;
```

---

## Emergency Contacts

- **OpenAI Status**: https://status.openai.com
- **N8N Docs**: https://docs.n8n.io
- **GitHub Status**: https://www.githubstatus.com
- **Project Issues**: Check IMPLEMENTATION.md troubleshooting

---

## Daily Checklist

### Before Starting Work

- ✅ N8N running
- ✅ Frontend running
- ✅ Workflows active (check in N8N UI)
- ✅ Database exists
- ✅ OpenAI API key valid

### After Completing 4 Weeks

- ✅ Write reflection essay
- ✅ Push code to GitHub
- ✅ Submit via frontend
- ✅ Wait for assessment
- ✅ Review scores and feedback
- ✅ Read new curriculum
- ✅ Backup database

### Weekly Maintenance

- ✅ Backup database
- ✅ Check N8N logs for errors
- ✅ Review concept mastery progress
- ✅ Update GitHub repos

---

**Keep this file handy for daily use!** 📌
