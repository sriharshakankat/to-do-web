"use client"

import { Sidebar } from "@/components/ui/Sidebar"
import { Cloud, CheckCircle } from "lucide-react"

export default function SyncPage() {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto p-4 pb-24 md:p-6">
        <h1 className="mb-6 text-2xl font-bold">Cloud Sync</h1>

        <div className="max-w-xl space-y-4">
          <div className="rounded-lg border bg-card p-4">
            <div className="flex items-center gap-2">
              <Cloud className="h-5 w-5 text-primary" />
              <h2 className="font-medium">Offline-first mode</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Tasks are stored in a self-hosted SQLite database on this server — no third-party
              cloud service or account is required. Enable notifications in Settings to receive
              Web Push alerts when tasks are due.
            </p>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <h2 className="mb-2 font-medium">Due-date reminders</h2>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4 text-green-500" />
              A background worker checks the database every 30 seconds and sends a Web Push
              notification when a task reaches its due date.
            </p>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <h2 className="mb-2 font-medium">Backups</h2>
            <p className="text-sm text-muted-foreground">
              Use Settings → Export JSON to back up your tasks. To restore, keep the exported file;
              a future update will add import support.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
