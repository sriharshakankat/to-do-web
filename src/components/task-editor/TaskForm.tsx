"use client"

import { useState } from "react"
import type { TodoItem } from "@/types/todo"
import { Calendar, Trash2, X } from "lucide-react"

export interface TaskFormData {
  title: string
  description?: string
  listId?: string | null
  priority: number
  dueDate?: string
}

interface TaskFormProps {
  task?: TodoItem | null
  onClose: () => void
  onSubmit: (data: TaskFormData) => Promise<void>
  onDelete?: (id: string) => Promise<void>
}

export function TaskForm({ task, onClose, onSubmit, onDelete }: TaskFormProps) {
  const isEditing = !!task
  const [title, setTitle] = useState(task?.title || "")
  const [description, setDescription] = useState(task?.description || "")
  const [priority, setPriority] = useState<number>(task?.priority || 3)
  const [dueDate, setDueDate] = useState<string>(
    task?.dueDate ? task.dueDate.slice(0, 10) : ""
  )
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError("Title is required")
      return
    }
    setError(null)
    setSaving(true)
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        listId: task?.listId || null,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      })
      onClose()
    } catch {
      setError("Failed to save task. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border bg-background p-4 shadow-lg sm:p-5"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {isEditing ? "Edit Task" : "New Task"}
          </h2>
          <button type="button" onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <p className="mb-3 rounded-md bg-destructive/10 p-2 text-sm text-destructive">{error}</p>
        )}

        <label className="mb-1 block text-sm font-medium">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mb-3 w-full rounded-md border bg-background p-2 text-sm"
          placeholder="What needs to be done?"
          autoFocus
        />

        <label className="mb-1 block text-sm font-medium">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mb-3 w-full rounded-md border bg-background p-2 text-sm"
          rows={3}
          placeholder="Optional details..."
        />

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="w-full rounded-md border bg-background p-2 text-sm"
            >
              {[5, 4, 3, 2, 1].map((p) => (
                <option key={p} value={p}>Priority {p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Due Date</label>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-md border bg-background p-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          {isEditing && onDelete ? (
            <button
              type="button"
              onClick={async () => {
                await onDelete(task!.id)
                onClose()
              }}
              className="flex items-center gap-1 rounded-md px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border px-4 py-2 text-sm hover:bg-accent"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
