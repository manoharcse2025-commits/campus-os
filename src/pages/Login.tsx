import { Eye, EyeOff, GraduationCap, Loader2 } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { SupabaseSetupNotice } from '../components/SupabaseSetupNotice'
import { useAuth } from '../context/AuthContext'
import { isValidEmail, normalizeEmail } from '../lib/validation'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const registrationMessage = (location.state as { message?: string } | null)?.message
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState(registrationMessage ?? '')
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')

    if (!isValidEmail(normalizeEmail(email))) {
      setError('Enter a valid email address.')
      return
    }

    setLoading(true)
    const result = await login(normalizeEmail(email), password)
    setLoading(false)

    if (!result.ok) {
      setError(result.error || 'Invalid email or password.')
      return
    }

    navigate(result.nextPath || '/app/dashboard')
  }

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-[42%] overflow-hidden bg-hero-gradient lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(129,140,248,0.4),transparent_55%)]" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-7 w-7" />
            <span className="font-display text-xl font-bold">CampusOS</span>
          </Link>
          <div>
            <h2 className="font-display text-3xl font-bold">Welcome back to CampusOS.</h2>
            <p className="mt-3 text-slate-200">
              Pick up where you left off — schedule, deadlines, and resources await.
            </p>
          </div>
          <p className="text-sm text-slate-300">Alpha Innovators · B.Tech CSE Mini Project</p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md animate-slide-up">
          <Link to="/" className="mb-6 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-gradient text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold">CampusOS</span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-navy-900 dark:text-white sm:text-3xl">
            Welcome Back
          </h1>
          <p className="mt-1 text-sm text-slate-500">Sign in with your email and password.</p>

          <SupabaseSetupNotice />

          {info && (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
              {info}
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                required
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  required
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
                {error.includes('verify your email') && (
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                    Open the link in your email, then sign in again to continue.
                  </p>
                )}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? 'Signing in…' : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-campus-blue hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
