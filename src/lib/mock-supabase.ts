// Minimal local mock client.
// The app now stores data in localStorage (see src/hooks/useTasks.ts),
// so this client exists only as a fallback for any legacy imports.
import type { TodoItem, TaskList } from '@/types/todo'

type TableName = 'task_lists' | 'todo_items' | 'activities'

export class MockSupabaseClient {
  private taskLists: Map<string, TaskList> = new Map()
  private todoItems: Map<string, TodoItem> = new Map()
  private activities: Map<string, Record<string, unknown>> = new Map()

  readonly auth = {
    getUser: async () => ({ data: { user: { id: 'local-user', email: 'local@example.com' } } }),
    signInWithPassword: async () => ({ data: null, error: null }),
    signOut: async () => ({ error: null }),
  }

  from(_table: TableName) {
    return {
      select: () => this,
      insert: async (row: Record<string, unknown>) => ({ data: row, error: null }),
      update: async (row: Record<string, unknown>) => ({ data: row, error: null }),
      delete: () => this,
      eq: () => this,
      order: () => this,
      single: async () => ({ data: null, error: null }),
      maybeSingle: async () => ({ data: null, error: null }),
    }
  }
}

export const createMockClient = () => new MockSupabaseClient()
export const mockSupabase = new MockSupabaseClient()
export default mockSupabase
