import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || undefined

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

/** Valid URL/key shape only — not a real project. Used so the app can mount when env is missing. */
const UNCONFIGURED_SUPABASE_URL = 'https://unconfigured.invalid.supabase.co'
const UNCONFIGURED_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.invalid'

if (!isSupabaseConfigured) {
  console.warn(
    '[CampusOS] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Pages will load; sign-in and database features are disabled until configured.',
  )
}

const authOptions = {
  persistSession: true,
  autoRefreshToken: true,
  detectSessionInUrl: true,
} as const

export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured ? supabaseUrl! : UNCONFIGURED_SUPABASE_URL,
  isSupabaseConfigured ? supabaseAnonKey! : UNCONFIGURED_ANON_KEY,
  { auth: authOptions },
)
