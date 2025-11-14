// Initialize SQLite database
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'curriculum.db');
const schemaPath = path.join(__dirname, 'init-database.sql');

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Create and initialize database
const db = new Database(dbPath);

// Read and execute schema
const schema = fs.readFileSync(schemaPath, 'utf8');
db.exec(schema);

console.log('✓ Database initialized successfully at:', dbPath);
console.log('✓ Tables created: cycles, assessments, concept_mastery, taught_weeks');

db.close();
