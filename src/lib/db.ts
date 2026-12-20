// Server-only SQLite database layer (better-sqlite3).
import Database from "better-sqlite3"
import fs from "node:fs"
import path from "node:path"

const DATA_DIR = process.env.TODO_DATA_DIR || path.join(process.cwd(), "data")
const DB_PATH = process.env.TODO_DB_PATH || path.join(DATA_DIR, "todo.db")

type DB = Database.Database

declare global {
  // eslint-disable-next-line no-var
  var __todoDb: DB | undefined
}

export function getDb(): DB {
  if (globalThis.__todoDb) return globalThis.__todoDb

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
  const db = new Database(DB_PATH)
  db.pragma("journal_mode = WAL")

  db.exec(`
    CREATE TABLE IF NOT EXISTS lists (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#1976D2',
      position INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      list_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      priority INTEGER NOT NULL DEFAULT 3,
      due_date TEXT,
      reminder_sent INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS subscriptions (
      endpoint TEXT PRIMARY KEY,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_tasks_due ON tasks (status, due_date);
  `)

  const count = db.prepare("SELECT COUNT(*) AS n FROM lists").get() as { n: number }
  if (count.n === 0) {
    const now = new Date().toISOString()
    const insert = db.prepare(
      "INSERT INTO lists (id, name, color, position, created_at) VALUES (?, ?, ?, ?, ?)"
    )
    insert.run("list-personal", "Personal", "#E91E63", 0, now)
    insert.run("list-work", "Work", "#1976D2", 1, now)
  }

  globalThis.__todoDb = db
  return db
}

export type DbTask = {
  id: string
  list_id: string
  title: string
  description: string | null
  status: "active" | "completed"
  priority: number
  due_date: string | null
  reminder_sent: number
  created_at: string
  updated_at: string
}

export type DbList = {
  id: string
  name: string
  color: string
  position: number
  created_at: string
}

export function toTask(row: DbTask) {
  return {
    id: row.id,
    userId: "local",
    listId: row.list_id,
    title: row.title,
    description: row.description ?? undefined,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date ?? undefined,
    reminderSent: !!row.reminder_sent,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function toList(row: DbList) {
  return {
    id: row.id,
    userId: "local",
    name: row.name,
    color: row.color,
    position: row.position,
    createdAt: row.created_at,
  }
}
