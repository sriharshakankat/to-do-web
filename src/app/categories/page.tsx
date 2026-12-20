"use client"

import { Sidebar } from "@/components/ui/Sidebar"
import { useTasks } from "@/hooks/useTasks"
import { Tag } from "lucide-react"

export default function CategoriesPage() {
  const { tasks, lists } = useTasks()

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto p-4 pb-24 md:p-6">
        <h1 className="mb-6 text-2xl font-bold">Categories</h1>

        {lists.length === 0 ? (
          <p className="text-sm text-muted-foreground">No categories yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lists.map((list) => {
              const count = tasks.filter((t) => t.listId === list.id).length
              return (
                <div key={list.id} className="rounded-lg border bg-card p-4">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4" style={{ color: list.color }} />
                    <h2 className="font-medium">{list.name}</h2>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{count} task(s)</p>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
