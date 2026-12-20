"use client"

import { useState } from "react"
import { TaskCard } from "./TaskCard"
import { Plus, Filter, CheckSquare } from "lucide-react"
import type { TodoItem, TaskList as TaskListItem } from "@/types/todo"

interface TaskListProps {
  tasks?: TodoItem[]
  lists?: TaskListItem[]
  onAdd?: () => void
  onToggleComplete?: (id: string) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  onEdit?: (task: TodoItem) => void
}

export function TaskList({
  tasks = [],
  lists = [],
  onAdd,
  onToggleComplete = async () => {},
  onDelete = async () => {},
  onEdit = () => {},
}: TaskListProps) {
  const [selectedListId, setSelectedListId] = useState<string | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState<"priority" | "dueDate" | "createdAt">("priority")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const visible = selectedListId ? tasks.filter((t) => t.listId === selectedListId) : tasks
  const sorted = [...visible].sort((a, b) => {
    let cmp = 0
    if (sortBy === "priority") cmp = a.priority - b.priority
    else if (sortBy === "dueDate") {
      const av = a.dueDate ? new Date(a.dueDate).getTime() : Infinity
      const bv = b.dueDate ? new Date(b.dueDate).getTime() : Infinity
      cmp = av - bv
    } else cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    return sortOrder === "asc" ? cmp : -cmp
  })

  const activeCount = tasks.filter((t) => t.status === "active").length
  const completedCount = tasks.filter((t) => t.status === "completed").length

  return (
    <div className="flex h-full flex-col rounded-lg border bg-card">
      <div className="border-b p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight">My Tasks</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent"
              title="Show filters"
            >
              <Filter className="h-5 w-5" />
            </button>
            <button
              onClick={onAdd}
              className="rounded-lg bg-primary p-2 text-primary-foreground transition-colors hover:opacity-90"
              title="Add task"
              aria-label="Add task"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>

        {lists.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setSelectedListId(null)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                selectedListId === null
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-accent"
              }`}
            >
              All Tasks ({tasks.length})
            </button>
            {lists.map((list) => (
              <button
                key={list.id}
                onClick={() => setSelectedListId(list.id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  selectedListId === list.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:bg-accent"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: list.color || "#1976d2" }}
                />
                {list.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {showFilters && (
        <div className="border-b bg-muted/50 p-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Sort By</label>
              <select
                className="w-full rounded-md border bg-background p-2 text-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              >
                <option value="priority">Priority</option>
                <option value="dueDate">Due Date</option>
                <option value="createdAt">Created</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Sort Order</label>
              <select
                className="w-full rounded-md border bg-background p-2 text-sm"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
            <div className="col-span-2 flex items-center justify-end gap-3 border-t pt-2">
              <span className="text-sm text-muted-foreground">
                {activeCount} Active • {completedCount} Completed
              </span>
              <button
                onClick={() => setShowFilters(false)}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                Close Filters
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 space-y-3 overflow-auto p-4">
        {sorted.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggleComplete={onToggleComplete}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))}

        {sorted.length === 0 && (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-muted-foreground">
            <CheckSquare className="mb-4 h-16 w-16 opacity-20" />
            <h3 className="mb-2 text-lg font-semibold">No tasks yet</h3>
            <p className="max-w-md text-center text-sm">
              Create your first task by clicking the + button. Organize tasks into lists and stay
              productive!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
