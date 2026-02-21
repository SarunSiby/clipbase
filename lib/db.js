import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db;

export function getDb() {
  if (!db) {
    // In production (Railway), we might want to store the DB in a persistent volume
    const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'clipbase.db');

    // Ensure the directory exists
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    console.log(`Initializing database at: ${dbPath}`);

    try {
      db = new Database(dbPath);
      db.pragma('journal_mode = WAL');
      db.pragma('foreign_keys = ON');
      initTables(db);
    } catch (error) {
      console.error('Failed to open database:', error);
      throw error;
    }
  }
  return db;
}

function initTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('creator', 'clipper')),
      avatar_url TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      creator_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      video_url TEXT NOT NULL,
      youtube_video_id TEXT DEFAULT '',
      thumbnail_url TEXT DEFAULT '',
      payout_rate REAL NOT NULL DEFAULT 1.0,
      budget REAL NOT NULL DEFAULT 100.0,
      budget_remaining REAL NOT NULL DEFAULT 100.0,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'paused', 'completed')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS clips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaign_id INTEGER NOT NULL,
      clipper_id INTEGER NOT NULL,
      youtube_url TEXT NOT NULL,
      youtube_video_id TEXT NOT NULL,
      title TEXT DEFAULT '',
      thumbnail_url TEXT DEFAULT '',
      view_count INTEGER DEFAULT 0,
      previous_view_count INTEGER DEFAULT 0,
      last_synced_at DATETIME,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      earnings REAL DEFAULT 0.0,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
      FOREIGN KEY (clipper_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_campaigns_creator ON campaigns(creator_id);
    CREATE INDEX IF NOT EXISTS idx_clips_campaign ON clips(campaign_id);
    CREATE INDEX IF NOT EXISTS idx_clips_clipper ON clips(clipper_id);
    CREATE INDEX IF NOT EXISTS idx_clips_status ON clips(status);
  `);
}
