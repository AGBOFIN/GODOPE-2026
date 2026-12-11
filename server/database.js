const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'inscriptions.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS inscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT UNIQUE NOT NULL,
      short_code TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      quartier TEXT,
      age_range TEXT NOT NULL,
      ami_mystere TEXT NOT NULL,
      ami_color TEXT,
      ami_drink TEXT,
      ami_music TEXT,
      ami_hobbies TEXT,
      ami_gift_idea TEXT,
      babyfoot INTEGER DEFAULT 0,
      playstation INTEGER DEFAULT 0,
      consent INTEGER NOT NULL,
      scanned INTEGER DEFAULT 0,
      scanned_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = db;
