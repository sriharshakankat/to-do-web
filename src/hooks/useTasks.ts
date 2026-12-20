"use client"

import { useState, useEffect, useCallback } from "react"
import type { TodoItem, TaskList } from "@/types/todo"

async function fetchData(): Promise<{ tasks: TodoItem[]; lists: TaskList[] }> {
  const res = await fetch("/api/data", { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to load data")
  return res.json()
}

export function useTasks() {
  const [tasks, setTasks] = useState<TodoItem[]>([])
  const [lists, setLists] = useState<TaskList[]>([])
  const [selectedListId, setSelectedListId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const data = await fetchData()
      setTasks(data.tasks)
      setLists(data.lists)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const createTask = useCallback(
    async (data: Omit<TodoItem, "id" | "createdAt" | "updatedAt">): Promise<TodoItem> => {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listId: data.listId,
          title: data.title,
          description: data.description,
          status: data.status,
          priority: data.priority,
          dueDate: data.dueDate,
        }),
      })
      if (!res.ok) throw new Error("Failed to create task")
      const task = (await res.json()) as TodoItem
      await refresh()
      return task
    },
    [refresh]
  )

  const updateTask = useCallback(
    async (data: TodoItem): Promise<TodoItem> => {
      const res = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: data.id,
          title: data.title,
          description: data.description,
          status: data.status,
          priority: data.priority,
          dueDate: data.dueDate,
          listId: data.listId,
        }),
      })
      if (!res.ok) throw new Error("Failed to update task")
      const task = (await res.json()) as TodoItem
      await refresh()
      return task
    },
    [refresh]
  )

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      const res = await fetch(`/api/tasks?id=${encodeURIComponent(id)}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed to delete task")
      await refresh()
    },
    [refresh]
  )

  const toggleTaskStatus = useCallback(
    async (id: string): Promise<void> => {
      const task = tasks.find((t) => t.id === id)
      if (!task) return
      await updateTask({
        ...task,
        status: task.status === "completed" ? "active" : "completed",
      })
    },
    [tasks, updateTask]
  )

  const createList = useCallback(
    async (data: Omit<TaskList, "id" | "createdAt">): Promise<TaskList> => {
      const res = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.name, color: data.color }),
      })
      if (!res.ok) throw new Error("Failed to create list")
      const list = (await res.json()) as TaskList
      await refresh()
      return list
    },
    [refresh]
  )

  return {
    tasks,
    lists,
    selectedListId,
    setSelectedListId,
    loading,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    createList,
    refresh,
  }
}
