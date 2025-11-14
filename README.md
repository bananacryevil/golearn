# Adaptive Go Learning Curriculum System

An AI-powered adaptive learning system that generates personalized 4-week curriculum blocks based on student performance. Built with N8N automation, GPT-4-turbo assessment, and a React frontend.

## Architecture

- **Frontend**: React/Next.js single-page dashboard
- **Backend**: N8N workflows for assessment and planning
- **Database**: SQLite for state persistence
- **AI**: OpenAI GPT-4-turbo for assessment and curriculum generation

## Features

- ✅ **Adaptive Learning**: AI analyzes essays and code to identify strengths and gaps
- ✅ **Personalized Curriculum**: Each 4-week block adapts to student performance
- ✅ **Topic Buffet System**: Balances reactive gaps with proactive backend essentials
- ✅ **Concept Mastery Tracking**: Monitors learning progress across 200+ concepts
- ✅ **Plateau Detection**: Alerts when struggling with same concepts repeatedly

## Project Structure

```
golearn/
├── .archive/              # Original static curriculum (reference)
├── data/                  # SQLite database and topic buffet
│   └── curriculum.db
├── frontend/              # React application
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── pages/        # Next.js pages
│   │   └── lib/          # Utilities
│   └── package.json
├── n8n-workflows/         # N8N workflow JSON exports
│   ├── setup-buffet.json
│   ├── main-submit.json
│   └── query-status.json
├── scripts/               # Database and utility scripts
│   ├── init-database.sql
│   ├── init-database.js
│   └── bootstrap-curriculum.json
└── prototype.txt          # Original concept document
```

## ⚠️ Important: Bug Fixes Applied

**FIXED (Nov 13, 2025)**: See [FIXES.md](FIXES.md) for details on recent bug fixes:
- ✅ Replaced SQLite nodes with Code nodes (N8N doesn't have SQLite connection type)
- ✅ Fixed Merge node configuration for proper Q1-Q4 merging
- ✅ Fixed binary data extraction in Combine JSON node

**If you imported workflows before this date**, please re-import them using the updated JSON files.

## Setup Instructions

### Prerequisites

- Node.js 18+
- N8N installed (`npm install -g n8n`)
- SQLite3
- OpenAI API key

### 1. Initialize Database

```bash
cd e:\repos\golearn
npm install better-sqlite3
node scripts/init-database.js
```

### 2. Configure N8N

1. Start N8N: `n8n start`
2. Navigate to http://localhost:5678
3. Import workflows from `n8n-workflows/` directory
4. Configure OpenAI credentials in N8N settings
5. Update workflow webhook URLs if needed

### 3. Generate Topic Buffet

1. Open "Setup: Generate Topic Buffet" workflow in N8N
2. Execute workflow (one-time setup)
3. Review generated `data/topic_buffet.json`
4. Manually refine concept names if needed

### 4. Install Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit http://localhost:3000

## Usage Workflow

### First Cycle (Bootstrap)

1. Open frontend dashboard
2. System automatically loads Week 1-4 Go Fundamentals curriculum
3. Complete 4 weeks of learning + capstone projects
4. Submit essay + code repository URL

### Subsequent Cycles

1. Submit essay (markdown) describing what you learned
2. Provide GitHub repo URL with code files
3. AI assesses essay and code (60-120 seconds)
4. Receive personalized next 4-week curriculum
5. View concept mastery scores and plateau alerts

## N8N Workflows

### 1. Setup: Generate Topic Buffet
- **Trigger**: Manual
- **Purpose**: Extract concepts from archived curriculum
- **Output**: `data/topic_buffet.json` with 52 weeks × concepts

### 2. Main: Submit Assignment
- **Trigger**: Webhook POST `/webhook/submit`
- **Steps**:
  1. Fetch code from GitHub
  2. Assess essay + code with GPT-4-turbo
  3. Select priority concepts using weighted algorithm
  4. Generate next 4-week curriculum
  5. Update concept mastery scores
  6. Return curriculum + assessment
- **Timeout**: 180 seconds

### 3. Query: Current Status
- **Trigger**: Webhook GET `/webhook/current`
- **Purpose**: Load active curriculum and recent assessments
- **Used by**: Frontend on page load

## Database Schema

### cycles
- Stores 4-week curriculum blocks
- Fields: id, cycle_num, curriculum_json, status, created_at

### assessments
- Stores student submissions and AI evaluations
- Fields: id, cycle_id, essay, code_repo_url, assessment_json, submitted_at

### concept_mastery
- Tracks mastery of 200+ individual concepts
- Fields: concept_name, current_score (1-5), last_cycle_id, times_seen

### taught_weeks
- Records which curriculum weeks have been covered
- Fields: id, cycle_id, week_id

## Assessment Scoring Rubric

All scores are 1-5 integers:

### Code Correctness
- 1: Syntax errors, won't compile/run
- 2: Runs but broken logic or crashes
- 3: Works for basic happy path cases
- 4: Handles most errors and edge cases
- 5: Comprehensive error handling with edge cases

### Code Idioms
- 1: Non-Go patterns (Java/Python style)
- 2: Compiles but poor naming/structure
- 3: Mostly idiomatic Go with minor issues
- 4: Proper Go conventions throughout
- 5: Exemplary Go style worthy of standard library

### Code Completeness
- 1: Missing >50% required features
- 2: Partial implementation (50-75%)
- 3: All core features present
- 4: Features + unit tests
- 5: Features + comprehensive tests + docs

## Adaptive Planning Algorithm

Weighted concept selection:
- **60% weight**: Concepts scored <3 in assessment (gaps)
- **30% weight**: Untaught North Star topics with prerequisites met
- **10% weight**: Concepts seen once (spaced repetition)

Selects 12-16 concepts → LLM generates 4-week curriculum

## Backup Strategy

```bash
# Manual backup
cp data/curriculum.db data/backups/curriculum-$(date +%Y%m%d).db

# Recommended: Weekly backups via scheduled task
```

## Troubleshooting

### Workflow timeout
- Increase N8N workflow timeout in settings to 180+ seconds

### Concept name mismatches
- Assessment LLM returns concepts that don't match database
- Fixed via `.toLowerCase().trim()` normalization

### Code fetching fails
- Ensure GitHub repo is public
- Verify file paths are comma-separated: `main.go,handlers/api.go`
- Fallback fetches `main.go` if paths empty

## API Endpoints

### POST /webhook/submit
Submit assessment for grading and get next curriculum.

**Request:**
```json
{
  "cycle_number": 1,
  "essay_text": "# What I Learned...",
  "code_repo_url": "https://github.com/user/repo",
  "code_file_paths": "main.go,cmd/app.go",
  "submission_timestamp": "2025-11-13T10:30:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "curriculum": {
    "objective": "Build RESTful APIs with Go",
    "weeks": [...]
  },
  "assessment": {
    "code_correctness": 4,
    "code_idioms": 3,
    "code_completeness": 4,
    "detailed_feedback": "...",
    "concept_scores": [...]
  },
  "plateau_alerts": [...],
  "next_cycle_num": 2
}
```

### GET /webhook/current
Get current active curriculum and recent assessments.

**Response:**
```json
{
  "current_curriculum": {...},
  "recent_assessments": [...],
  "current_cycle": 1
}
```

## Environment Variables

Create `.env` in project root:

```
OPENAI_API_KEY=sk-...
N8N_WEBHOOK_URL=http://localhost:5678
DATABASE_PATH=./data/curriculum.db
```

## Quick Links

- 🔧 **[FIXES.md](FIXES.md)** - Recent bug fixes and re-import instructions (READ THIS FIRST!)
- 🚀 **[QUICKREF.md](QUICKREF.md)** - Quick reference card (start here for daily use!)
- 📋 **[SETUP.md](SETUP.md)** - Complete setup instructions (first-time setup)
- 📊 **[IMPLEMENTATION.md](IMPLEMENTATION.md)** - Full implementation details and architecture
- ⚙️ **[N8N-CONFIG.md](N8N-CONFIG.md)** - N8N workflow configuration guide
- 💬 **[PROMPTS.md](PROMPTS.md)** - All LLM prompts and customization guide
- 📝 **[prototype.txt](prototype.txt)** - Original concept document

## Files Reference

### Core System Files
- `data/curriculum.db` - SQLite database (auto-created)
- `data/topic_buffet.json` - Concept inventory (generated by workflow)
- `scripts/bootstrap-curriculum.json` - First 4-week module
- `scripts/init-database.sql` - Database schema
- `scripts/init-database.js` - Database initialization script

### N8N Workflows
- `n8n-workflows/1-setup-buffet.json` - Topic buffet generator
- `n8n-workflows/2-main-submit.json` - Main assessment + planning workflow
- `n8n-workflows/3-query-status.json` - Status query endpoint

### Frontend
- `frontend/src/app/page.tsx` - Main React component
- `frontend/src/app/globals.css` - Styles
- `frontend/.env.local` - Environment config (create from .env.local.example)

## License

MIT

## Credits

Based on adaptive learning principles and the "North Star" curriculum approach.
