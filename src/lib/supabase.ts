// Local-only data layer - no external services required.
// Uses an in-memory mock client (see mock-supabase.ts) so the app
// works without Supabase, Docker databases, or any signup.
import { mockSupabase } from './mock-supabase'

export const supabase = mockSupabase
export default supabase
