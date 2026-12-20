// Due-date reminder worker.
// Runs alongside the Next.js app, checks SQLite every 30s for due tasks,
// and sends Web Push notifications to all registered subscriptions.
const Database = require("better-sqlite3")
const webpush = require("web-push")
const fs = require("node:fs")
const path = require("node:path")

const DATA_DIR = process.env.TODO_DATA_DIR || path.join(process.cwd(), "data")
const DB_PATH = process.env.TODO_DB_PATH || path.join(DATA_DIR, "todo.db")
const KEY_FILE = path.join(DATA_DIR, "vapid.json")
const SUBJECT = process.env.VAPID_SUBJECT || "mailto:admin@localhost"
const INTERVAL_MS = Number(process.env.WORKER_INTERVAL_MS || 30000)

function loadKeys() {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  if (fs.existsSync(KEY_FILE)) return JSON.parse(fs.readFileSync(KEY_FILE, "utf8"))
  const keys = webpush.generateVAPIDKeys()
  const tmp = `${KEY_FILE}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(keys))
  fs.renameSync(tmp, KEY_FILE)
  console.log("[worker] generated VAPID keys")
  return keys
}

const keys = loadKeys()
webpush.setVapidDetails(SUBJECT, keys.publicKey, keys.privateKey)

let db
function getDb() {
  if (!db) db = new Database(DB_PATH)
  return db
}

async function tick() {
  let due, subs
  try {
    const conn = getDb()
    due = conn
      .prepare(
        `SELECT id, title, due_date FROM tasks
         WHERE status = 'active' AND due_date IS NOT NULL AND due_date <= ? AND reminder_sent = 0`
      )
      .all(new Date().toISOString())
    subs = conn.prepare("SELECT endpoint, p256dh, auth FROM subscriptions").all()
  } catch (err) {
    // Database/tables not created yet (app hasn't served a request)
    return
  }

  if (due.length === 0) return
  if (subs.length === 0) {
    console.log(`[worker] ${due.length} due task(s) but no push subscriptions yet`)
    return
  }

  for (const task of due) {
    const payload = JSON.stringify({
      title: "Task due",
      body: task.title,
      url: "/",
    })
    let successes = 0
    const results = await Promise.allSettled(
      subs.map((s) =>
        webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload
        )
      )
    )
    results.forEach((r, i) => {
      if (r.status === "fulfilled") {
        successes++
      } else {
        const code = r.reason?.statusCode
        if (code === 404 || code === 410) {
          try {
            getDb().prepare("DELETE FROM subscriptions WHERE endpoint = ?").run(subs[i].endpoint)
            console.log(`[worker] removed expired subscription ${code}`)
          } catch {}
        } else {
          console.error(`[worker] push failed: ${r.reason?.message || r.reason}`)
        }
      }
    })

    if (successes > 0) {
      getDb().prepare("UPDATE tasks SET reminder_sent = 1 WHERE id = ?").run(task.id)
      console.log(`[worker] notified "${task.title}" (${successes} subscription(s))`)
    }
  }
}

async function loop() {
  while (true) {
    try {
      await tick()
    } catch (err) {
      console.error("[worker] tick error:", err.message)
    }
    await new Promise((r) => setTimeout(r, INTERVAL_MS))
  }
}

console.log(`[worker] started; db=${DB_PATH}; interval=${INTERVAL_MS}ms`)
loop()
