"use client"

import { useState } from "react"
import { TaskList } from "@/components/task-list/TaskList"
import { Sidebar } from "@/components/ui/Sidebar"
import { TaskForm, type TaskFormData } from "@/components/task-editor/TaskForm"
import { useTasks } from "@/hooks/useTasks"
import type { TodoItem } from "@/types/todo"

export default function Home() {
  const { tasks, lists, createTask, updateTask, deleteTask, toggleTaskStatus } = useTasks()
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<TodoItem | null>(null)

  const openNew = () => {
    setEditingTask(null)
    setFormOpen(true)
  }

  const openEdit = (task: TodoItem) => {
    setEditingTask(task)
    setFormOpen(true)
  }

  const handleSubmit = async (data: TaskFormData) => {
    if (editingTask) {
      await updateTask({
        ...editingTask,
        title: data.title,
        description: data.description,
        priority: data.priority as TodoItem["priority"],
        dueDate: data.dueDate,
      })
    } else {
      await createTask({
        userId: "local",
        listId: data.listId || lists[0]?.id || "list-personal",
        title: data.title,
        description: data.description,
        status: "active",
        priority: data.priority as TodoItem["priority"],
        dueDate: data.dueDate,
      })
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-auto p-4 pb-24 md:p-6">
          <TaskList
            tasks={tasks}
            lists={lists}
            onAdd={openNew}
            onEdit={openEdit}
            onDelete={deleteTask}
            onToggleComplete={toggleTaskStatus}
          />
        </main>
      </div>

      {formOpen && (
        <TaskForm
          task={editingTask}
          onClose={() => setFormOpen(false)}
          onSubmit={handleSubmit}
          onDelete={deleteTask}
        />
      )}
    </div>
  )
}
