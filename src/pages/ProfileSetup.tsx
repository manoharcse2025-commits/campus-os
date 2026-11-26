import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Mail,
  Plus,
  Trash2,
  User,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { BRANCHES, SECTIONS, SEMESTERS, YEARS_OF_STUDY } from '../constants/academics'
import { Card } from '../components/ui/Card'
import { useAuth } from '../context/AuthContext'
import { MAX_PROFILE_IMAGE_BYTES } from '../lib/profileHelpers'
import { cn } from '../lib/utils'
import type { StudentProfile, StudentSubject } from '../types'

const STEPS = [
  { id: 1, label: 'Personal', icon: User },
  { id: 2, label: 'College', icon: Building2 },
  { id: 3, label: 'Contact', icon: Mail },
  { id: 4, label: 'Subjects', icon: BookOpen },
] as const

function emptySubject(semester: string): StudentSubject {
  return { subjectName: '', subjectCode: '', semester }
}

export default function ProfileSetup() {
  const { user, profile, isAuthenticated, isFullyVerified, authReady, saveProfile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [removePhoto, setRemovePhoto] = useState(false)

  const [form, setForm] = useState(() => ({
    fullName: profile?.fullName || user?.fullName || '',
    fatherName: profile?.fatherName || '',
    college: profile?.college || '',
    university: profile?.university || '',
    enrollmentNumber: profile?.enrollmentNumber || '',
    branch: profile?.branch || BRANCHES[0],
    year: profile?.year || YEARS_OF_STUDY[0],
    semester: profile?.semester || SEMESTERS[0],
    section: profile?.section || SECTIONS[0],
    email: profile?.email || user?.email || '',
    mobile: profile?.mobile || user?.mobile || '',
    subjects:
      profile && profile.subjects.length > 0
        ? profile.subjects
        : [emptySubject(profile?.semester || SEMESTERS[0])],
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

  useEffect(() => {
    if (profile?.profileImageUrl && !photoPreview) {
      setPhotoPreview(profile.profileImageUrl)
    }
  }, [profile?.profileImageUrl, photoPreview])

  const progressPct = useMemo(() => (step / STEPS.length) * 100, [step])

  if (!authReady) return null
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }
  if (!isFullyVerified) {
    return <Navigate to="/verify" replace />
  }
  if (profile?.profileComplete) {
    return <Navigate to="/app/dashboard" replace />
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
    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      setError('Photo must be under 2 MB.')
      return
    }
    setPhotoFile(file)
    setRemovePhoto(false)
    const reader = new FileReader()
    reader.onload = () => setPhotoPreview(String(reader.result || ''))
    reader.readAsDataURL(file)
  }

  const addSubject = () => {
    setForm((prev) => ({
      ...prev,
      subjects: [...prev.subjects, emptySubject(prev.semester)],
    }))
  }

  const updateSubject = (index: number, patch: Partial<StudentSubject>) => {
    setForm((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s, i) =>
        i === index ? { ...s, ...patch, semester: prev.semester } : s,
      ),
    }))
  }

  const removeSubject = (index: number) => {
    setForm((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((_, i) => i !== index),
    }))
  }

  const validateStep = () => {
    if (step === 1) {
      if (!form.fullName.trim()) return 'Full name is required.'
      if (!form.fatherName.trim()) return "Father's name is required."
    }
    if (step === 2) {
      if (!form.college.trim()) return 'College name is required.'
      if (!form.university.trim()) return 'University name is required.'
    }
    if (step === 4) {
      const valid = form.subjects.filter(
        (s) => s.subjectName.trim() && s.subjectCode.trim(),
      )
      if (valid.length < 1) return 'Add at least one subject with name and code.'
      const codes = valid.map((s) => s.subjectCode.trim().toUpperCase())
      if (new Set(codes).size !== codes.length) {
        return 'Subject codes must be unique for this semester.'
      }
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

  const onComplete = async (e: FormEvent) => {
    e.preventDefault()
    const msg = validateStep()
    if (msg) {
      setError(msg)
      return
    }

    const cleanedSubjects = form.subjects
      .filter((s) => s.subjectName.trim() && s.subjectCode.trim())
      .map((s) => ({
        subjectName: s.subjectName.trim(),
        subjectCode: s.subjectCode.trim().toUpperCase(),
        semester: form.semester,
      }))

    const next: StudentProfile = {
      fullName: form.fullName.trim(),
      fatherName: form.fatherName.trim(),
      college: form.college.trim(),
      university: form.university.trim(),
      enrollmentNumber: form.enrollmentNumber.trim() || undefined,
      branch: form.branch,
      year: form.year,
      semester: form.semester,
      section: form.section,
      email: form.email.trim(),
      mobile: form.mobile.trim(),
      phoneE164: user.phoneE164,
      profileImageUrl: removePhoto ? undefined : profile?.profileImageUrl,
      subjects: cleanedSubjects,
      profileComplete: true,
    }

    setSaving(true)
    const result = await saveProfile(next, {
      photoFile: photoFile ?? undefined,
      removePhoto,
    })
    setSaving(false)

    if (!result.ok) {
      setError(result.error || 'Could not save profile.')
      return
    }
    navigate('/app/dashboard')
  }

  const avatarSrc = photoPreview
  const initial = form.fullName.trim().charAt(0).toUpperCase() || 'S'

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--bg)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.12),_transparent_55%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-gradient text-white shadow-soft">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-bold text-navy-900 dark:text-white">CampusOS</p>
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
                <div className="flex flex-col items-center gap-4 border-b border-slate-100 pb-6 dark:border-navy-700">
                  <div className="relative">
                    <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-4xl font-bold text-white shadow-soft ring-4 ring-white dark:ring-navy-800">
                      {avatarSrc ? (
                        <img src={avatarSrc} alt="Profile preview" className="h-full w-full object-cover" />
                      ) : (
                        initial
                      )}
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-navy-900 dark:text-white">
                      Upload Profile Photo
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Optional · JPG or PNG · Max 2 MB</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <label className="btn-secondary cursor-pointer">
                      <Camera className="h-4 w-4" />
                      Take Photo
                      <input
                        type="file"
                        accept="image/*"
                        capture="user"
                        className="hidden"
                        onChange={(e) => onPhotoChange(e.target.files?.[0] || null)}
                      />
                    </label>
                    <label className="btn-secondary cursor-pointer">
                      Choose from Files
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => onPhotoChange(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                  {(avatarSrc || profile?.profileImageUrl) && (
                    <button
                      type="button"
                      className="text-xs font-semibold text-rose-600 hover:underline"
                      onClick={() => {
                        setPhotoFile(null)
                        setPhotoPreview('')
                        setRemovePhoto(true)
                      }}
                    >
                      Remove photo
                    </button>
                  )}
                </div>

                <div>
                  <label className="label">Full Name</label>
                  <input
                    required
                    className="input-field"
                    value={form.fullName}
                    onChange={(e) => update('fullName', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Father&apos;s Name</label>
                  <input
                    required
                    className="input-field"
                    value={form.fatherName}
                    onChange={(e) => update('fatherName', e.target.value)}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-slide-up space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label">College Name</label>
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
                  <div className="sm:col-span-2">
                    <label className="label">Enrollment / Student ID (optional)</label>
                    <input
                      className="input-field"
                      value={form.enrollmentNumber}
                      onChange={(e) => update('enrollmentNumber', e.target.value)}
                      placeholder="e.g. AIT-CSE-09"
                    />
                  </div>
                  <div>
                    <label className="label">Year of Study</label>
                    <select
                      className="input-field"
                      value={form.year}
                      onChange={(e) => update('year', e.target.value)}
                    >
                      {YEARS_OF_STUDY.map((y) => (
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
                      onChange={(e) => {
                        const sem = e.target.value
                        update('semester', sem)
                        setForm((prev) => ({
                          ...prev,
                          semester: sem,
                          subjects: prev.subjects.map((s) => ({ ...s, semester: sem })),
                        }))
                      }}
                    >
                      {SEMESTERS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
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
                  <label className="label">Email</label>
                  <div className="relative">
                    <input
                      readOnly
                      className="input-field bg-slate-50 pr-24 dark:bg-navy-900/50"
                      value={form.email}
                    />
                    {user.emailVerified && (
                      <span className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <label className="label">Phone</label>
                  <div className="relative">
                    <input
                      readOnly
                      className="input-field bg-slate-50 dark:bg-navy-900/50"
                      value={`+91 ${form.mobile}`}
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-slide-up space-y-4">
                <p className="text-sm text-slate-500">
                  Subjects for {form.semester} · {form.branch}. Add each course you are enrolled in.
                </p>
                {form.subjects.map((subject, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-navy-600 dark:bg-navy-900/40"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Subject {index + 1}
                      </span>
                      {form.subjects.length > 1 && (
                        <button
                          type="button"
                          className="text-rose-600 hover:text-rose-700"
                          onClick={() => removeSubject(index)}
                          aria-label="Remove subject"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="label">Subject Name</label>
                        <input
                          className="input-field"
                          placeholder="Data Structures"
                          value={subject.subjectName}
                          onChange={(e) => updateSubject(index, { subjectName: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="label">Subject Code</label>
                        <input
                          className="input-field uppercase"
                          placeholder="KCS301"
                          value={subject.subjectCode}
                          onChange={(e) =>
                            updateSubject(index, {
                              subjectCode: e.target.value.toUpperCase(),
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="btn-secondary w-full" onClick={addSubject}>
                  <Plus className="h-4 w-4" />
                  Add Subject
                </button>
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
                disabled={step === 1 || saving}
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
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {saving ? 'Saving…' : 'Complete Profile'}
                </button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
