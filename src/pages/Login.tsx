import { Eye, EyeOff, GraduationCap } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login, profile } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [identifier, setIdentifier] = useState('manohar@campusos.edu')
  const [password, setPassword] = useState('demo1234')

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    const result = login(identifier.trim(), password, remember)
    if (!result.ok) {
      setError(result.error || 'Login failed.')
      return
    }
    const complete = JSON.parse(localStorage.getItem('campusos_profiles') || '{}')
    const sessionId =
      localStorage.getItem('campusos_session') || sessionStorage.getItem('campusos_session')
    const p = sessionId ? complete[sessionId] : null
    navigate(p?.profileComplete || profile?.profileComplete ? '/app/dashboard' : '/profile-setup')
  }

  const socialContinue = () => {
    setError('Social login will connect when Firebase is configured. Use the demo account for now.')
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
            <div className="mt-6 rounded-2xl border border-white/15 bg-white/10 p-4 text-sm backdrop-blur">
              <p className="font-semibold">Demo credentials</p>
              <p className="mt-1 text-slate-200">Email: manohar@campusos.edu</p>
              <p className="text-slate-200">Password: demo1234</p>
            </div>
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
          <p className="mt-1 text-sm text-slate-500">Login to continue to your academic dashboard.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label className="label">Email / Mobile Number</label>
              <input
                required
                className="input-field"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@college.edu or mobile"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-slate-300 text-campus-blue"
                />
                Remember Me
              </label>
              <button
                type="button"
                className="font-medium text-campus-blue hover:underline"
                onClick={() =>
                  setError('Password reset will be available after Firebase Auth is connected.')
                }
              >
                Forgot Password?
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full">
              Login
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200 dark:bg-navy-600" />
            <span className="text-xs text-slate-400">OR</span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-navy-600" />
          </div>

          <div className="space-y-2.5">
            <button type="button" onClick={socialContinue} className="btn-secondary w-full">
              Continue with Google
            </button>
            <button type="button" onClick={socialContinue} className="btn-secondary w-full">
              Continue with Facebook
            </button>
          </div>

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
