import { NextResponse } from "next/server"
import { randomUUID } from "node:crypto"
import { getDb, toList, type DbList } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(req: Request) {
  const body = await req.json()
  if (!body?.name) return NextResponse.json({ error: "name is required" }, { status: 400 })

  const db = getDb()
  const id = randomUUID()
  const count = (db.prepare("SELECT COUNT(*) AS n FROM lists").get() as { n: number }).n
  db.prepare("INSERT INTO lists (id, name, color, position, created_at) VALUES (?, ?, ?, ?, ?)").run(
    id,
    body.name.trim(),
    body.color || "#1976D2",
    count,
    new Date().toISOString()
  )
  const row = db.prepare("SELECT * FROM lists WHERE id = ?").get(id) as DbList
  return NextResponse.json(toList(row), { status: 201 })
}
