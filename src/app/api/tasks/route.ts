import { NextResponse } from "next/server"
import { randomUUID } from "node:crypto"
import { getDb, toTask, type DbTask } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(req: Request) {
  const body = await req.json()
  if (!body?.title || typeof body.title !== "string") {
    return NextResponse.json({ error: "title is required" }, { status: 400 })
  }
  const db = getDb()
  const now = new Date().toISOString()
  const id = randomUUID()
  const listId = body.listId || "list-personal"
  const priority = Math.min(5, Math.max(1, Number(body.priority) || 3))

  db.prepare(
    `INSERT INTO tasks (id, list_id, title, description, status, priority, due_date, reminder_sent, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
  ).run(
    id,
    listId,
    body.title.trim(),
    body.description?.trim() || null,
    body.status === "completed" ? "completed" : "active",
    priority,
    body.dueDate || null,
    now,
    now
  )

  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id) as DbTask
  return NextResponse.json(toTask(row), { status: 201 })
}

export async function PATCH(req: Request) {
  const body = await req.json()
  if (!body?.id) return NextResponse.json({ error: "id is required" }, { status: 400 })

  const db = getDb()
  const current = db.prepare("SELECT * FROM tasks WHERE id = ?").get(body.id) as DbTask | undefined
  if (!current) return NextResponse.json({ error: "not found" }, { status: 404 })

  const next = {
    title: body.title ?? current.title,
    description: body.description !== undefined ? body.description : current.description,
    status: body.status ?? current.status,
    priority: body.priority !== undefined ? Math.min(5, Math.max(1, Number(body.priority))) : current.priority,
    due_date: body.dueDate !== undefined ? body.dueDate : current.due_date,
    list_id: body.listId ?? current.list_id,
  }

  // Reset the reminder flag when the due date changes
  const resetReminder = body.dueDate !== undefined && body.dueDate !== current.due_date

  db.prepare(
    `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, list_id = ?,
     reminder_sent = CASE WHEN ? THEN 0 ELSE reminder_sent END, updated_at = ? WHERE id = ?`
  ).run(
    next.title,
    next.description,
    next.status === "completed" ? "completed" : "active",
    next.priority,
    next.due_date,
    next.list_id,
    resetReminder ? 1 : 0,
    new Date().toISOString(),
    body.id
  )

  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(body.id) as DbTask
  return NextResponse.json(toTask(row))
}

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 })
  const info = getDb().prepare("DELETE FROM tasks WHERE id = ?").run(id)
  return NextResponse.json({ deleted: info.changes })
}
