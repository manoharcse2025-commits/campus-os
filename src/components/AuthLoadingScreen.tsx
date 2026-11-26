import { GraduationCap, Loader2 } from 'lucide-react'

export function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-gradient text-white">
          <GraduationCap className="h-6 w-6" />
        </div>
        <Loader2 className="h-6 w-6 animate-spin text-campus-blue" />
        <p className="text-sm text-slate-500">Loading your session…</p>
      </div>
    </div>
  )
}
