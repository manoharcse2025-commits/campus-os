import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Camera,
  Check,
  GraduationCap,
  Mail,
  User,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { useAuth } from '../context/AuthContext'
import { SUBJECT_OPTIONS } from '../data/mockData'
import { cn } from '../lib/utils'
import type { StudentProfile } from '../types'

const STEPS = [
  { id: 1, label: 'Personal', icon: User },
  { id: 2, label: 'Academic', icon: Building2 },
  { id: 3, label: 'Contact', icon: Mail },
  { id: 4, label: 'Subjects', icon: BookOpen },
] as const

const BRANCHES = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
]

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year']
const SEMESTERS = [
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester',
]
const SECTIONS = ['A', 'B', 'C', 'D']

const DEFAULT_SUBJECTS = [
  'Data Structures',
  'Database Management Systems',
  'Digital Logic Design',
  'Mathematics',
  'Python Programming',
]

export default function ProfileSetup() {
  const { user, profile, isAuthenticated, saveProfile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')

  const [form, setForm] = useState(() => ({
    photoDataUrl: profile?.photoDataUrl || '',
    fullName: profile?.fullName || user?.fullName || '',
    fatherName: profile?.fatherName || '',
    college: profile?.college || 'Alpha Institute of Technology',
    university: profile?.university || 'State Technical University',
    collegeCode: profile?.collegeCode || 'AIT-CSE-09',
    branch: profile?.branch || 'Computer Science & Engineering',
    year: profile?.year || '2nd Year',
    semester: profile?.semester || '3rd Semester',
    section: profile?.section || 'A',
    email: profile?.email || user?.email || '',
    mobile: profile?.mobile || user?.mobile || '',
    subjects: profile?.subjects?.length ? profile.subjects : DEFAULT_SUBJECTS,
  }))

  useEffect(() => {
    if (!user) return
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user.fullName,
      email: prev.email || user.email,
      mobile: prev.mobile || user.mobile,
    }))
  }, [user])

  const progressPct = useMemo(() => (step / STEPS.length) * 100, [step])

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setError('')
  }

  const onPhotoChange = (file: File | null) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file for your profile photo.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Photo must be under 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      update('photoDataUrl', String(reader.result || ''))
    }
    reader.readAsDataURL(file)
  }

  const toggleSubject = (subject: string) => {
    setForm((prev) => {
      const exists = prev.subjects.includes(subject)
      return {
        ...prev,
        subjects: exists
          ? prev.subjects.filter((s) => s !== subject)
          : [...prev.subjects, subject],
      }
    })
    setError('')
  }

  const validateStep = () => {
    if (step === 1) {
      if (!form.fullName.trim()) return 'Full name is required.'
      if (!form.fatherName.trim()) return "Father's name is required."
    }
    if (step === 2) {
      if (!form.college.trim()) return 'College name is required.'
      if (!form.university.trim()) return 'University name is required.'
      if (!form.collegeCode.trim()) return 'College code is required.'
    }
    if (step === 3) {
      if (!form.email.trim() || !form.email.includes('@')) return 'Enter a valid email address.'
      if (!/^\d{10}$/.test(form.mobile.trim())) return 'Enter a valid 10-digit mobile number.'
    }
    if (step === 4) {
      if (form.subjects.length < 3) return 'Select at least 3 subjects to personalize your dashboard.'
    }
    return ''
  }

  const goNext = () => {
    const msg = validateStep()
    if (msg) {
      setError(msg)
      return
    }
    setError('')
    setStep((s) => Math.min(4, s + 1))
  }

  const goBack = () => {
    setError('')
    setStep((s) => Math.max(1, s - 1))
  }

  const onComplete = (e: FormEvent) => {
    e.preventDefault()
    const msg = validateStep()
    if (msg) {
      setError(msg)
      return
    }
    const next: StudentProfile = {
      photoDataUrl: form.photoDataUrl || undefined,
      fullName: form.fullName.trim(),
      fatherName: form.fatherName.trim(),
      college: form.college.trim(),
      university: form.university.trim(),
      collegeCode: form.collegeCode.trim(),
      branch: form.branch,
      year: form.year,
      semester: form.semester,
      section: form.section,
      email: form.email.trim(),
      mobile: form.mobile.trim(),
      subjects: form.subjects,
      profileComplete: true,
    }
    saveProfile(next)
    navigate('/app/dashboard')
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--bg)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.12),_transparent_55%)]" />
      <div className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-gradient text-white shadow-soft">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-bold text-navy-900 dark:text-white">
              CampusOS
            </p>
            <p className="text-xs text-slate-500">Complete your student profile</p>
          </div>
        </div>

        <Card className="!p-0 overflow-hidden">
          <div className="border-b border-slate-200/80 bg-gradient-to-r from-navy-900 to-navy-800 px-5 py-6 text-white sm:px-8">
            <p className="text-sm font-medium text-blue-200">
              Step {step} of {STEPS.length}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              Set up your academic identity
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              A few details help CampusOS personalize your timetable, attendance, and resources.
            </p>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-400 to-indigo-300 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {STEPS.map((s) => {
                const Icon = s.icon
                const done = step > s.id
                const active = step === s.id
                return (
                  <div
                    key={s.id}
                    className={cn(
                      'flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition',
                      active && 'bg-white text-navy-900',
                      done && 'bg-emerald-500/20 text-emerald-200',
                      !active && !done && 'bg-white/10 text-slate-300',
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                    {s.label}
                  </div>
                )
              })}
            </div>
          </div>

          <form onSubmit={onComplete} className="px-5 py-6 sm:px-8 sm:py-8">
            {step === 1 && (
              <div className="animate-slide-up space-y-5">
                <div>
                  <h2 className="section-title">Personal details</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Add a photo and confirm your name as it appears on college records.
                  </p>
                </div>

                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <div className="relative">
                    <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-3xl font-bold text-white shadow-soft">
                      {form.photoDataUrl ? (
                        <img
                          src={form.photoDataUrl}
                          alt="Profile preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        form.fullName.trim().charAt(0).toUpperCase() || 'S'
                      )}
                    </div>
                    <label className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-navy-900 text-white shadow-card transition hover:bg-navy-800 dark:bg-campus-blue">
                      <Camera className="h-4 w-4" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => onPhotoChange(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-navy-900 dark:text-white">
                      Profile photo
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Optional · JPG or PNG · Max 2 MB
                    </p>
                    {form.photoDataUrl && (
                      <button
                        type="button"
                        className="mt-2 text-xs font-semibold text-rose-600 hover:underline"
                        onClick={() => update('photoDataUrl', '')}
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="label">Full Name</label>
                  <input
                    required
                    className="input-field"
                    value={form.fullName}
                    onChange={(e) => update('fullName', e.target.value)}
                    placeholder="Manohar Yadav"
                  />
                </div>
                <div>
                  <label className="label">Father&apos;s Name</label>
                  <input
                    required
                    className="input-field"
                    value={form.fatherName}
                    onChange={(e) => update('fatherName', e.target.value)}
                    placeholder="Rajesh Yadav"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-slide-up space-y-5">
                <div>
                  <h2 className="section-title">Academic details</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Tell us where you study so filters and resources stay relevant.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label">College</label>
                    <input
                      required
                      className="input-field"
                      value={form.college}
                      onChange={(e) => update('college', e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">University</label>
                    <input
                      required
                      className="input-field"
                      value={form.university}
                      onChange={(e) => update('university', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label">College Code</label>
                    <input
                      required
                      className="input-field"
                      value={form.collegeCode}
                      onChange={(e) => update('collegeCode', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label">Branch</label>
                    <select
                      className="input-field"
                      value={form.branch}
                      onChange={(e) => update('branch', e.target.value)}
                    >
                      {BRANCHES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Year</label>
                    <select
                      className="input-field"
                      value={form.year}
                      onChange={(e) => update('year', e.target.value)}
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Semester</label>
                    <select
                      className="input-field"
                      value={form.semester}
                      onChange={(e) => update('semester', e.target.value)}
                    >
                      {SEMESTERS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Section</label>
                    <select
                      className="input-field"
                      value={form.section}
                      onChange={(e) => update('section', e.target.value)}
                    >
                      {SECTIONS.map((s) => (
                        <option key={s} value={s}>
                          Section {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-slide-up space-y-5">
                <div>
                  <h2 className="section-title">Contact details</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    We&apos;ll use these for academic alerts and account recovery.
                  </p>
                </div>
                <div>
                  <label className="label">Email</label>
                  <input
                    required
                    type="email"
                    className="input-field"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    placeholder="you@college.edu"
                  />
                </div>
                <div>
                  <label className="label">Mobile Number</label>
                  <input
                    required
                    type="tel"
                    className="input-field"
                    value={form.mobile}
                    onChange={(e) => update('mobile', e.target.value)}
                    placeholder="9876543210"
                    maxLength={10}
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-slide-up space-y-5">
                <div>
                  <h2 className="section-title">Your subjects</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Selected subjects personalize your dashboard, timetable filters, and progress
                    tracker. The common library stays broader so you can still browse notes across
                    the campus.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {SUBJECT_OPTIONS.map((subject) => {
                    const selected = form.subjects.includes(subject)
                    return (
                      <button
                        key={subject}
                        type="button"
                        onClick={() => toggleSubject(subject)}
                        className={cn(
                          'rounded-full border px-3.5 py-2 text-sm font-semibold transition',
                          selected
                            ? 'border-campus-blue bg-blue-50 text-blue-700 shadow-sm dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-300',
                        )}
                      >
                        {selected && <Check className="mr-1.5 inline h-3.5 w-3.5" />}
                        {subject}
                      </button>
                    )
                  })}
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50/80 px-4 py-3 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
                  <span className="font-semibold">{form.subjects.length} subjects</span> selected ·
                  Pick the ones you are enrolled in this semester.
                </div>
              </div>
            )}

            {error && (
              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={goBack}
                disabled={step === 1}
                className="btn-secondary disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {step < 4 ? (
                <button type="button" onClick={goNext} className="btn-primary">
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button type="submit" className="btn-primary">
                  <Check className="h-4 w-4" />
                  Complete Profile
                </button>
              )}
            </div>
          </form>
        </Card>

        <p className="mt-6 text-center text-xs text-slate-400">
          Signed in as {user.email} · You can update these details later from Profile.
        </p>
      </div>
    </div>
  )
}
