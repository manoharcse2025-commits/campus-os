import { Eye, EyeOff, GraduationCap } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    const result = register({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      mobile: form.mobile.trim(),
      password: form.password,
    })
    if (!result.ok) {
      setError(result.error || 'Registration failed.')
      return
    }
    navigate('/profile-setup')
  }

  const socialContinue = () => {
    setError('Social login will connect when Firebase is configured. Use email registration for now.')
  }

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-[42%] overflow-hidden bg-hero-gradient lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(96,165,250,0.35),transparent_50%)]" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-7 w-7" />
            <span className="font-display text-xl font-bold">CampusOS</span>
          </Link>
          <div>
            <h2 className="font-display text-3xl font-bold leading-snug">
              One workspace for your entire academic journey.
            </h2>
            <p className="mt-3 text-slate-200">
              Timetable, assignments, attendance, exams, notes, and progress — organized.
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
            Create Your CampusOS Account
          </h1>
          <p className="mt-1 text-sm text-slate-500">Start organizing your academics today.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            {(
              [
                ['fullName', 'Full Name', 'text', 'Manohar Yadav'],
                ['email', 'Email', 'email', 'you@college.edu'],
                ['mobile', 'Mobile Number', 'tel', '9876543210'],
              ] as const
            ).map(([key, label, type, placeholder]) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input
                  required
                  type={type}
                  className="input-field"
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </div>
            ))}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pr-11"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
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
            <div>
              <label className="label">Confirm Password</label>
              <input
                required
                type={showPassword ? 'text' : 'password'}
                className="input-field"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full">
              Create Account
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
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-campus-blue hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
