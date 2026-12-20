import { cn } from "@/lib/utils"
import { CheckCircle, Clock, Trash2, Edit3 } from "lucide-react"
import { TodoItem } from "@/types/todo"
import type { ReactNode } from "react"

interface TaskCardProps {
  task: TodoItem
  onToggleComplete: (id: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onEdit: (task: TodoItem) => void
  priorityLabel?: string
}

export function TaskCard({ task, onToggleComplete, onDelete, onEdit }: TaskCardProps) {
  const priorityColors = {
    1: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    2: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
    3: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
    4: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    5: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  }

  const statusIcon = task.status === 'completed' ? (
    <CheckCircle className="h-5 w-5 text-green-500" />
  ) : (
    <Clock className="h-5 w-5 text-muted-foreground" />
  )

  // Generate priority label if needed
  const priorityLabel = task.priority ? `Priority ${task.priority}` : undefined

  return (
    <div
      onClick={() => onEdit(task)}
      className={`cursor-pointer rounded-lg border p-3 transition-all hover:shadow-md animate-in fade-in duration-200 sm:p-4 ${
        task.status === 'completed'
          ? 'bg-muted opacity-75'
          : 'bg-card hover:bg-accent/50'
      }`}
    >
      <div className="flex items-start justify-between gap-3" onClick={(e) => { e.stopPropagation(); onToggleComplete(task.id); }}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            {statusIcon}
            <h3
              className={cn(
                "font-medium leading-tight text-base",
                task.status === 'completed' ? "line-through text-muted-foreground" : "text-foreground"
              )}
            >
              {task.title}
            </h3>
          </div>

          {task.description && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-3 mt-3 flex-wrap">
            {/* Due Date */}
            {task.dueDate && (
              <p className={cn(
                "text-xs",
                new Date(task.dueDate).getTime() <= Date.now() && task.status !== 'completed'
                  ? "text-destructive"
                  : "text-muted-foreground"
              )}>
                <Clock className="h-3 w-3 inline mr-1" />
                Due: {new Date(task.dueDate).toLocaleDateString()}
              </p>
            )}

            {/* Priority Badge */}
            {priorityLabel && (
              <span
                className={cn(
                  "text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap",
                  priorityColors[task.priority] || priorityColors[3]
                )}
              >
                {priorityLabel}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onEdit(task)
            }}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:text-primary"
            title="Edit task"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(task.id)
            }}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:text-destructive"
            title="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
