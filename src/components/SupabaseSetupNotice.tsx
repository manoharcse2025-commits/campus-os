import { isSupabaseConfigured } from '../lib/supabase'

export function SupabaseSetupNotice() {
  if (isSupabaseConfigured) return null
  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
      Supabase is not configured. Add <code className="text-xs">VITE_SUPABASE_URL</code> and{' '}
      <code className="text-xs">VITE_SUPABASE_ANON_KEY</code> to{' '}
      <code className="text-xs">.env.local</code>, run <code className="text-xs">schema.sql</code>{' '}
      in your project, then restart the dev server. See SETUP.md.
    </div>
  )
}
