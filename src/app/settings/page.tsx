"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/ui/Sidebar"
import { NotificationsToggle } from "@/components/ui/NotificationsToggle"
import { Download, Trash2 } from "lucide-react"

export default function SettingsPage() {
  const [taskCount, setTaskCount] = useState(0)

  const loadCount = async () => {
    try {
      const res = await fetch("/api/data", { cache: "no-store" })
      const data = await res.json()
      setTaskCount(data.tasks?.length || 0)
    } catch {
      setTaskCount(0)
    }
  }

  useEffect(() => {
    loadCount()
  }, [])

  const exportData = async () => {
    const res = await fetch("/api/data", { cache: "no-store" })
    const data = await res.json()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "todo-cloud-backup.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearData = async () => {
    if (!confirm("Delete all tasks from the server? This cannot be undone.")) return
    const res = await fetch("/api/data", { cache: "no-store" })
    const data = await res.json()
    await Promise.all(
      (data.tasks || []).map((t: { id: string }) =>
        fetch(`/api/tasks?id=${encodeURIComponent(t.id)}`, { method: "DELETE" })
      )
    )
    loadCount()
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto p-4 pb-24 md:p-6">
        <h1 className="mb-6 text-2xl font-bold">Settings</h1>

        <div className="max-w-xl space-y-4">
          <NotificationsToggle />

          <div className="rounded-lg border bg-card p-4">
            <h2 className="font-medium">Storage</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tasks are stored in a local SQLite database on the server. Currently {taskCount}{" "}
              task(s) saved.
            </p>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <h2 className="mb-3 font-medium">Backup</h2>
            <button
              onClick={exportData}
              className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90"
            >
              <Download className="h-4 w-4" /> Export JSON
            </button>
          </div>

          <div className="rounded-lg border border-destructive/40 bg-card p-4">
            <h2 className="mb-3 font-medium text-destructive">Danger zone</h2>
            <button
              onClick={clearData}
              className="flex items-center gap-2 rounded-md bg-destructive px-4 py-2 text-sm text-destructive-foreground hover:opacity-90"
            >
              <Trash2 className="h-4 w-4" /> Clear all tasks
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
