"use client"

import { Sidebar } from "@/components/ui/Sidebar"
import { useTasks } from "@/hooks/useTasks"
import { CalendarDays } from "lucide-react"

export default function CalendarPage() {
  const { tasks } = useTasks()

  const withDueDates = tasks
    .filter((t) => t.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())

  const grouped = withDueDates.reduce<Record<string, typeof withDueDates>>((acc, task) => {
    const day = new Date(task.dueDate!).toLocaleDateString(undefined, {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    })
    ;(acc[day] ||= []).push(task)
    return acc
  }, {})

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto p-4 pb-24 md:p-6">
        <h1 className="mb-6 text-2xl font-bold">Calendar</h1>

        {withDueDates.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-muted-foreground">
            <CalendarDays className="mb-4 h-12 w-12 opacity-20" />
            <p className="text-sm">No tasks with due dates yet.</p>
            <p className="text-xs">Add a due date to a task to see it here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([day, dayTasks]) => (
              <section key={day}>
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  {day}
                </h2>
                <div className="space-y-2">
                  {dayTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`rounded-lg border bg-card p-3 text-sm ${
                        task.status === "completed" ? "opacity-60 line-through" : ""
                      }`}
                    >
                      {task.title}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
