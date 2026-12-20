// Server-only VAPID key management. Keys persist in data/vapid.json so the
// Next.js app and the reminder worker use the same key pair.
import webpush from "web-push"
import fs from "node:fs"
import path from "node:path"

const DATA_DIR = process.env.TODO_DATA_DIR || path.join(process.cwd(), "data")
const KEY_FILE = path.join(DATA_DIR, "vapid.json")
const SUBJECT = process.env.VAPID_SUBJECT || "mailto:admin@localhost"

type Keys = { publicKey: string; privateKey: string }

export function getVapidKeys(): Keys {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  if (fs.existsSync(KEY_FILE)) {
    return JSON.parse(fs.readFileSync(KEY_FILE, "utf8")) as Keys
  }
  const keys = webpush.generateVAPIDKeys()
  const tmp = `${KEY_FILE}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(keys))
  fs.renameSync(tmp, KEY_FILE)
  return keys
}

export function getWebPush() {
  const keys = getVapidKeys()
  webpush.setVapidDetails(SUBJECT, keys.publicKey, keys.privateKey)
  return webpush
}
