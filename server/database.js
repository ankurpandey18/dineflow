
const { DatabaseSync } = require('node:sqlite')
const path = require('path')

const dbPath = path.join(__dirname, 'dineflow.db')

const db = new DatabaseSync(dbPath)

// Create orders table if it does not exist
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    table_number TEXT NOT NULL,
    items TEXT NOT NULL,
    total REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    estimated_time INTEGER,
    accepted_at TEXT,
    estimated_ready_at TEXT,
    ready_at TEXT,
    created_at TEXT NOT NULL
  )
`)

console.log('DineFlow SQLite database connected!')

module.exports = db
