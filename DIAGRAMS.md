# System Architecture Diagrams

## High-Level Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         STUDENT                                  │
│                                                                   │
│  Learns for 4 weeks → Writes Essay → Pushes Code to GitHub      │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          │ Submit
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React/Next.js)                      │
│                   http://localhost:3000                          │
│                                                                   │
│  • Display current 4-week curriculum                             │
│  • Submission form (essay + GitHub URL)                          │
│  • Show assessment results                                       │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          │ POST /webhook/submit
                          │ GET /webhook/current
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   N8N AUTOMATION LAYER                           │
│                   http://localhost:5678                          │
│                                                                   │
│  ┌──────────────────────────────────────────────────┐           │
│  │ Workflow: Main Submission Pipeline               │           │
│  │ ┌──────────────────────────────────────────────┐ │           │
│  │ │ 1. Fetch GitHub Code                         │ │           │
│  │ └──────────┬───────────────────────────────────┘ │           │
│  │            ▼                                      │           │
│  │ ┌──────────────────────────────────────────────┐ │           │
│  │ │ 2. GPT-4 Assessment                          │ │           │
│  │ │    • Analyze essay (strengths/gaps)          │ │           │
│  │ │    • Review code (correctness/idioms)        │ │           │
│  │ │    • Score concepts 1-5                      │ │           │
│  │ └──────────┬───────────────────────────────────┘ │           │
│  │            ▼                                      │           │
│  │ ┌──────────────────────────────────────────────┐ │           │
│  │ │ 3. Weighted Concept Selection                │ │           │
│  │ │    • 60% from gaps (scored <3)               │ │           │
│  │ │    • 30% from North Star progression         │ │           │
│  │ │    • 10% from spaced repetition              │ │           │
│  │ └──────────┬───────────────────────────────────┘ │           │
│  │            ▼                                      │           │
│  │ ┌──────────────────────────────────────────────┐ │           │
│  │ │ 4. GPT-4 Curriculum Generation               │ │           │
│  │ │    • Create adaptive 4-week plan             │ │           │
│  │ │    • Address identified gaps                 │ │           │
│  │ │    • Progress toward backend mastery         │ │           │
│  │ └──────────┬───────────────────────────────────┘ │           │
│  │            ▼                                      │           │
│  │ ┌──────────────────────────────────────────────┐ │           │
│  │ │ 5. Update Database & Respond                 │ │           │
│  │ └──────────────────────────────────────────────┘ │           │
│  └──────────────────────────────────────────────────┘           │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          │ SQL Queries
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   SQLITE DATABASE                                │
│                   data/curriculum.db                             │
│                                                                   │
│  ┌────────────┐  ┌────────────┐  ┌─────────────┐  ┌──────────┐ │
│  │  cycles    │  │assessments │  │concept_     │  │taught_   │ │
│  │            │  │            │  │mastery      │  │weeks     │ │
│  │ • cycle_num│  │ • essay    │  │ • concept   │  │ • week_id│ │
│  │ • curriculum│ │ • code_url │  │ • score 1-5 │  │ • cycle  │ │
│  │ • status   │  │ • assessment│ │ • times_seen│  │          │ │
│  └────────────┘  └────────────┘  └─────────────┘  └──────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Adaptive Learning Loop

```
┌─────────────────────────────────────────────────────────────┐
│                    CYCLE N: LEARNING PHASE                   │
│              (Student works for 4 weeks)                     │
│                                                              │
│  Week 1 → Week 2 → Week 3 → Week 4 → Capstone Project      │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                 CYCLE N: SUBMISSION PHASE                    │
│           (Student reflects and submits work)                │
│                                                              │
│  • Write essay explaining concepts learned                   │
│  • Push code to GitHub repository                            │
│  • Submit through frontend form                              │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              CYCLE N: AI ASSESSMENT PHASE                    │
│            (GPT-4 analyzes performance)                      │
│                                                              │
│  Essay Analysis:                  Code Review:               │
│  ✓ What they understand well     ✓ Correctness: X/5         │
│  ✗ What concepts are fuzzy       ✓ Idioms: Y/5              │
│                                   ✓ Completeness: Z/5        │
│                                                              │
│  Concept Scores:                                             │
│  • goroutines: 4/5                                           │
│  • channels: 2/5 ⚠️                                          │
│  • interfaces: 5/5 ✓                                         │
│  • error handling: 3/5                                       │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│          CYCLE N: CONCEPT SELECTION PHASE                    │
│       (Weighted algorithm picks priority topics)             │
│                                                              │
│  Gap Concepts (scored <3):     Weight = 3                    │
│  • channels (scored 2/5)                                     │
│  • sync primitives (scored 2/5)                              │
│                                                              │
│  Progression Concepts:          Weight = 2                   │
│  • HTTP handlers                                             │
│  • routing patterns                                          │
│  • JSON encoding                                             │
│                                                              │
│  Review Concepts:               Weight = 1                   │
│  • structs (seen once)                                       │
│                                                              │
│  → Sample 12-16 concepts using weighted probability          │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│         CYCLE N+1: CURRICULUM GENERATION PHASE               │
│        (GPT-4 creates personalized 4-week plan)              │
│                                                              │
│  Objective: "Build RESTful APIs with Go"                     │
│                                                              │
│  Week 1: HTTP Fundamentals                                   │
│  • Reinforce channels (low score)                            │
│  • Introduce net/http package                                │
│  Capstone: Basic HTTP server                                 │
│                                                              │
│  Week 2: Routing & Middleware                                │
│  • gorilla/mux framework                                     │
│  • Middleware patterns                                       │
│  Capstone: RESTful API with routes                           │
│                                                              │
│  Week 3: JSON & Validation                                   │
│  • JSON encoding/decoding                                    │
│  • Input validation                                          │
│  Capstone: API with validation                               │
│                                                              │
│  Week 4: Error Handling & Testing                            │
│  • Error handling patterns                                   │
│  • Integration testing                                       │
│  Capstone: Tested, production-ready API                      │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              CYCLE N+1: LEARNING PHASE                       │
│          (Loop back to top - repeat forever!)                │
└─────────────────────────────────────────────────────────────┘
```

---

## Concept Selection Algorithm (Detailed)

```
┌───────────────────────────────────────────────────────┐
│              INPUT: Assessment Results                 │
│                                                        │
│  Concept Scores from current cycle:                   │
│  • go modules: 4                                       │
│  • control flow: 5                                     │
│  • slices: 3                                           │
│  • maps: 2  ← Gap!                                     │
│  • structs: 4                                          │
│  • interfaces: 2  ← Gap!                               │
│  • goroutines: 3                                       │
│  • channels: 2  ← Gap!                                 │
└────────────────────────┬──────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│         STEP 1: Identify Gaps (score < 3)             │
│                                                        │
│  gap_concepts = [                                      │
│    {name: "maps", weight: 3},                          │
│    {name: "interfaces", weight: 3},                    │
│    {name: "channels", weight: 3}                       │
│  ]                                                     │
└────────────────────────┬──────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│    STEP 2: Find Untaught Progression Topics           │
│                                                        │
│  Load topic_buffet.json:                              │
│  • Week 5: HTTP Handlers (prerequisites: weeks 1-4)   │
│  • Week 6: Routing (prerequisites: week 5)            │
│  • Week 14: Databases (prerequisites: weeks 1-6)      │
│                                                        │
│  Filter: prerequisites met? avg_score(prereqs) >= 3   │
│                                                        │
│  untaught_weeks = [Week 5, Week 6]  (first 6)        │
│                                                        │
│  progression_concepts = [                              │
│    {name: "http handlers", weight: 2, week: 5},       │
│    {name: "routing", weight: 2, week: 6},             │
│    {name: "middleware", weight: 2, week: 6}           │
│  ]                                                     │
└────────────────────────┬──────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│      STEP 3: Add Spaced Repetition Reviews            │
│                                                        │
│  Query DB: concepts with times_seen=1 AND             │
│            last_cycle < (current_cycle - 2)           │
│                                                        │
│  review_concepts = [                                   │
│    {name: "structs", weight: 1}                        │
│  ]                                                     │
└────────────────────────┬──────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│       STEP 4: Combine All Concepts Into Pool          │
│                                                        │
│  pool = [                                              │
│    {name: "maps", weight: 3},                          │
│    {name: "interfaces", weight: 3},                    │
│    {name: "channels", weight: 3},                      │
│    {name: "http handlers", weight: 2},                 │
│    {name: "routing", weight: 2},                       │
│    {name: "middleware", weight: 2},                    │
│    {name: "structs", weight: 1}                        │
│  ]                                                     │
│                                                        │
│  Total weight = 16                                     │
└────────────────────────┬──────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│       STEP 5: Weighted Random Sampling                │
│                                                        │
│  Select 14 concepts using weighted probability:       │
│                                                        │
│  Probability of selecting "maps" = 3/16 = 18.75%      │
│  Probability of selecting "structs" = 1/16 = 6.25%    │
│                                                        │
│  → Sample without replacement 14 times                 │
│                                                        │
│  selected = [                                          │
│    "maps", "interfaces", "channels",                   │
│    "http handlers", "routing", "middleware",           │
│    "interfaces" (selected again due to high weight),   │
│    "channels" (selected again),                        │
│    ... 14 total                                        │
│  ]                                                     │
└────────────────────────┬──────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│             OUTPUT: Priority Concepts                  │
│        (Sent to GPT-4 curriculum generation)          │
│                                                        │
│  "Generate curriculum using these concepts:"           │
│  • maps                                                │
│  • interfaces                                          │
│  • channels                                            │
│  • http handlers                                       │
│  • routing                                             │
│  • middleware                                          │
│  • json encoding                                       │
│  ... (14 total)                                        │
└───────────────────────────────────────────────────────┘
```

---

## Database Relationships

```
┌─────────────────────┐
│      cycles         │
│                     │
│  id (PK)           │
│  cycle_num         │◄──────────┐
│  curriculum_json   │           │
│  status            │           │
│  created_at        │           │
└──────────┬──────────┘           │
           │                      │ FK: cycle_id
           │                      │
           │ FK: cycle_id         │
           │                      │
┌──────────▼──────────┐   ┌──────┴──────────┐
│   assessments       │   │  taught_weeks   │
│                     │   │                 │
│  id (PK)           │   │  id (PK)        │
│  cycle_id (FK)     │   │  cycle_id (FK)  │
│  essay             │   │  week_id        │
│  code_repo_url     │   │                 │
│  assessment_json   │   └─────────────────┘
│  submitted_at      │
└────────────────────┘

┌─────────────────────┐
│  concept_mastery    │
│                     │
│  concept_name (PK) │
│  current_score     │
│  last_cycle_id (FK)│──────┐
│  times_seen        │      │
└────────────────────┘      │
                            │
                            │ FK: last_cycle_id
                            │
                     ┌──────▼──────┐
                     │   cycles    │
                     │   (same as  │
                     │    above)   │
                     └─────────────┘
```

---

## File Structure

```
golearn/
│
├── 📄 Core Documentation
│   ├── README.md                  # Main overview
│   ├── SETUP.md                   # Setup guide
│   ├── QUICKREF.md                # Daily reference
│   ├── IMPLEMENTATION.md          # Technical details
│   ├── N8N-CONFIG.md              # Workflow config
│   ├── PROMPTS.md                 # LLM prompts
│   └── prototype.txt              # Original concept
│
├── 🗄️ Database & Data
│   └── data/
│       ├── curriculum.db          # SQLite DB (gitignored)
│       ├── topic_buffet.json      # Concept inventory (gitignored)
│       └── backups/               # DB backups (gitignored)
│
├── 🔧 Scripts
│   └── scripts/
│       ├── init-database.sql      # DB schema
│       ├── init-database.js       # DB init script
│       └── bootstrap-curriculum.json  # First 4 weeks
│
├── 🤖 N8N Workflows
│   └── n8n-workflows/
│       ├── 1-setup-buffet.json    # One-time setup
│       ├── 2-main-submit.json     # Core workflow
│       └── 3-query-status.json    # Status API
│
├── 🎨 Frontend Application
│   └── frontend/
│       ├── package.json
│       ├── tsconfig.json
│       ├── next.config.js
│       ├── .env.local.example
│       └── src/
│           └── app/
│               ├── layout.tsx
│               ├── page.tsx      # Main UI (550 lines)
│               └── globals.css
│
└── 📦 Root Config
    ├── package.json
    ├── setup.ps1                 # PowerShell setup
    └── .gitignore
```

---

## Timeline Visualization

```
┌────────────────────────────────────────────────────────────┐
│                    52-WEEK PROGRESSION                      │
└────────────────────────────────────────────────────────────┘

Cycle 1 (Weeks 1-4): Go Fundamentals [Bootstrap]
├─ Week 1: Basic syntax, types, control flow
├─ Week 2: Slices, maps, structs, functions
├─ Week 3: Methods, interfaces
└─ Week 4: Goroutines, channels
      │
      ├─ Submit essay + code
      ▼
Cycle 2 (Weeks 5-8): [Adaptive based on Cycle 1]
├─ If weak on interfaces → Reinforce with practical projects
├─ If strong on concurrency → Advance to HTTP servers
├─ Week 5-8: Custom curriculum generated by AI
└─ Week 8: Capstone project
      │
      ├─ Submit essay + code
      ▼
Cycle 3 (Weeks 9-12): [Adaptive based on Cycle 2]
├─ Progress toward databases/APIs
├─ Address any persistent gaps
└─ Week 12: Integrated project
      │
      ⋮
      │
Cycle 13 (Weeks 49-52): DevOps & Production
├─ Week 49: CI/CD pipelines
├─ Week 50: Kubernetes deployment
├─ Week 51: Monitoring & logging
└─ Week 52: Final capstone - Production system
      │
      ▼
🎓 RESULT: Hirable Backend Engineer
```

---

Keep these diagrams for visual reference!
