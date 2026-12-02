const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'leads.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    inquiry_type TEXT NOT NULL,
    first_name TEXT, last_name TEXT NOT NULL,
    email TEXT NOT NULL, phone TEXT NOT NULL, company TEXT,
    event_date TEXT, occasion TEXT, is_wedding TEXT, servings TEXT,
    allergies TEXT, cake_size TEXT, cake_flavors TEXT, cookie_flavors TEXT,
    other_goodies TEXT, vision TEXT, inspiration_link TEXT, pickup TEXT,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  );
`);
module.exports = db;
