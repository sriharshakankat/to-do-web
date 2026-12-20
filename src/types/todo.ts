// Todo Item
export interface TodoItem {
  id: string
  userId: string
  listId: string
  title: string
  description?: string
  body?: Record<string, any> // Rich text content (TipTap editor)
  status: 'active' | 'completed'
  priority: 1 | 2 | 3 | 4 | 5
  dueDate?: string
  reminderEnabled?: boolean
  reminderAt?: string
  createdAt: string
  updatedAt: string
}

// Task List
export interface TaskList {
  id: string
  userId: string
  name: string
  icon?: string
  color: string
  position: number
  createdAt: string
  updatedAt?: string
}

// Category/Tag
export interface Category {
  id: string
  userId: string
  name: string
  color: string
  createdAt: string
}

// User Profile (linked to Supabase auth.users)
export interface UserProfile {
  id: string
  email: string
  fullName?: string
  avatarUrl?: string
  settings: AppSettings
  createdAt: string
  updatedAt: string
}

// Application Settings
export interface AppSettings {
  theme: 'light' | 'dark' | 'auto'
  reminderSoundEnabled: boolean
  autoArchiveCompleted: boolean
  showDueDateOnTaskCard: boolean
  notificationsEnabled: boolean
}

// Activity Log Entry (audit trail)
export interface ActivityLog {
  id: string
  userId: string
  action: 'create' | 'update' | 'delete' | 'complete' | 'delete'
  entityType: 'todo_item' | 'task_list' | 'category'
  entityId?: string
  details: Record<string, any>
  createdAt: string
}
