import Database from 'better-sqlite3';
import path from 'node:path';
import { app } from 'electron';

let database: Database.Database | undefined;
export function getDatabase(): Database.Database {
  if (!database) {
    database = new Database(path.join(app.getPath('userData'), 'callcue.sqlite'));
    database.pragma('journal_mode = WAL');
    database.exec('CREATE TABLE IF NOT EXISTS question_history (id TEXT PRIMARY KEY, question TEXT NOT NULL, answer TEXT NOT NULL, source_path TEXT, created_at TEXT NOT NULL);');
  }
  return database;
}
export function closeDatabase() { if (database) { database.close(); database = undefined; } }
