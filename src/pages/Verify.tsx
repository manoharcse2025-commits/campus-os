import { CheckCircle2, GraduationCap, Loader2, Mail, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { AuthLoadingScreen } from '../components/AuthLoadingScreen'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { cn } from '../lib/utils'

export default function VerifyPage() {
  const {
    user,
    isAuthenticated,
    authReady,
    isFullyVerified,
    profile,
    resendEmailVerification,
    refreshProfile,
  } = useAuth()
  const navigate = useNavigate()

  const [emailMsg, setEmailMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    void refreshProfile()
  }, [refreshProfile])

  useEffect(() => {
    if (!isAuthenticated || user?.emailVerified) return
    const id = window.setInterval(() => {
      if (isSupabaseConfigured) void supabase.auth.refreshSession()
    }, 8000)
    return () => window.clearInterval(id)
  }, [isAuthenticated, user?.emailVerified])

  const onResendEmail = useCallback(async () => {
    setEmailMsg(null)
    setBusy(true)
    const result = await resendEmailVerification()
    setBusy(false)
    setEmailMsg(
      result.ok
        ? 'Verification email sent. Check your inbox and spam folder.'
        : result.error || 'Could not send email.',
    )
  }, [resendEmailVerification])

  if (!authReady) return <AuthLoadingScreen />

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (isFullyVerified) {
    return (
      <Navigate
        to={profile?.profileComplete ? '/app/dashboard' : '/profile-setup'}
        replace
      />
    )
  }

  const emailDone = Boolean(user?.emailVerified)

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--bg)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.12),_transparent_55%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-lg flex-col px-4 py-10">
        <Link to="/" className="mb-8 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-gradient text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold">CampusOS</span>
        </Link>

        <Card>
          <h1 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
            Verify your email
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Confirm your email address before setting up your profile.
          </p>

          <div className="mt-8 space-y-6">
            <section
              className={cn(
                'rounded-xl border p-4',
                emailDone
                  ? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-900 dark:bg-emerald-950/30'
                  : 'border-slate-200 dark:border-navy-600',
              )}
            >
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-campus-blue" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-navy-900 dark:text-white">Email</h2>
                    {emailDone && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{user?.email}</p>
                  {!emailDone && (
                    <>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        Open the link in the email we sent. After confirming, return here — this
                        page updates automatically.
                      </p>
                      <button
                        type="button"
                        className="btn-secondary mt-3"
                        disabled={busy}
                        onClick={() => void onResendEmail()}
                      >
                        {busy ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RefreshCw className="h-4 w-4" />
                        )}
                        Resend verification email
                      </button>
                    </>
                  )}
                  {emailMsg && (
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{emailMsg}</p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {emailDone && (
            <button
              type="button"
              className="btn-primary mt-8 w-full"
              onClick={() =>
                navigate(profile?.profileComplete ? '/app/dashboard' : '/profile-setup')
              }
            >
              Continue
            </button>
          )}
        </Card>
      </div>
    </div>
  )
}
