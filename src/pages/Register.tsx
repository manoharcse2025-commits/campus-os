import { Eye, EyeOff, GraduationCap, Loader2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SupabaseSetupNotice } from '../components/SupabaseSetupNotice'
import { DEFAULT_COUNTRY_CODE } from '../constants/academics'
import { useAuth } from '../context/AuthContext'
import {
  isValidEmail,
  normalizeEmail,
  normalizeIndianMobile,
  PASSWORD_REQUIREMENTS,
  validatePassword,
} from '../lib/validation'
import { cn } from '../lib/utils'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    countryCode: DEFAULT_COUNTRY_CODE,
    mobile: '',
    password: '',
    confirmPassword: '',
  })

  const passwordCheck = useMemo(() => validatePassword(form.password), [form.password])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    const email = normalizeEmail(form.email)
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.')
      return
    }

    const mobile = normalizeIndianMobile(form.mobile)
    if (mobile.length !== 10) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }

    if (!passwordCheck.ok) {
      setError('Password does not meet the requirements below.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    const result = await register({
      fullName: form.fullName.trim(),
      email,
      mobile,
      countryCode: form.countryCode,
      password: form.password,
    })
    setLoading(false)

    if (!result.ok) {
      setError(result.error || 'Registration failed.')
      return
    }
    if (result.needsEmailConfirmation) {
      navigate('/login', {
        state: {
          message:
            'Account created. Check your email for a verification link, then sign in to continue.',
        },
      })
      return
    }
    navigate('/verify')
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

          <SupabaseSetupNotice />

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label className="label" htmlFor="fullName">
                Full Name
              </label>
              <input
                id="fullName"
                required
                className="input-field"
                placeholder="Manohar Yadav"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                required
                type="email"
                className="input-field"
                placeholder="you@college.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="mobile">
                Phone Number
              </label>
              <div className="flex gap-2">
                <select
                  className="input-field w-24 shrink-0"
                  value={form.countryCode}
                  onChange={(e) => setForm({ ...form, countryCode: e.target.value })}
                  aria-label="Country code"
                >
                  <option value="+91">+91</option>
                  <option value="+1">+1</option>
                  <option value="+44">+44</option>
                </select>
                <input
                  id="mobile"
                  required
                  type="tel"
                  className="input-field flex-1"
                  placeholder="9876543210"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.mobile}
                  onChange={(e) =>
                    setForm({ ...form, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                />
              </div>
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
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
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
              <ul className="mt-2 space-y-1 text-xs text-slate-500">
                {PASSWORD_REQUIREMENTS.map((req) => {
                  const met =
                    req === 'At least 8 characters'
                      ? form.password.length >= 8
                      : req === 'One uppercase letter'
                        ? /[A-Z]/.test(form.password)
                        : req === 'One lowercase letter'
                          ? /[a-z]/.test(form.password)
                          : req === 'One number'
                            ? /[0-9]/.test(form.password)
                            : /[^A-Za-z0-9]/.test(form.password)
                  return (
                    <li
                      key={req}
                      className={cn(met && 'text-emerald-600 dark:text-emerald-400')}
                    >
                      {met ? '✓' : '○'} {req}
                    </li>
                  )
                })}
              </ul>
            </div>
            <div>
              <label className="label" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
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

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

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
