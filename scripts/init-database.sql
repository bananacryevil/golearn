-- Initialize SQLite database schema for adaptive curriculum system

-- Stores learning cycles (4-week blocks)
CREATE TABLE IF NOT EXISTS cycles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cycle_num INTEGER NOT NULL,
    curriculum_json TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stores student submissions and AI assessments
CREATE TABLE IF NOT EXISTS assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cycle_id INTEGER NOT NULL,
    essay TEXT NOT NULL,
    code_repo_url TEXT,
    code_file_paths TEXT,
    assessment_json TEXT NOT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cycle_id) REFERENCES cycles(id)
);

-- Tracks mastery level of individual concepts
CREATE TABLE IF NOT EXISTS concept_mastery (
    concept_name TEXT PRIMARY KEY,
    current_score INTEGER DEFAULT 0 CHECK(current_score BETWEEN 0 AND 5),
    last_cycle_id INTEGER,
    times_seen INTEGER DEFAULT 0,
    FOREIGN KEY (last_cycle_id) REFERENCES cycles(id)
);

-- Tracks which curriculum weeks have been taught
CREATE TABLE IF NOT EXISTS taught_weeks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cycle_id INTEGER NOT NULL,
    week_id INTEGER NOT NULL,
    FOREIGN KEY (cycle_id) REFERENCES cycles(id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_cycles_status ON cycles(status);
CREATE INDEX IF NOT EXISTS idx_cycles_cycle_num ON cycles(cycle_num);
CREATE INDEX IF NOT EXISTS idx_assessments_cycle ON assessments(cycle_id);
CREATE INDEX IF NOT EXISTS idx_concept_mastery_score ON concept_mastery(current_score);
CREATE INDEX IF NOT EXISTS idx_taught_weeks_cycle ON taught_weeks(cycle_id);
