import { Camera, Mail, Pencil, Phone, Save, X } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Card, PageHeader } from '../components/ui/Card'
import { Toast } from '../components/ui/Toast'
import { useAuth } from '../context/AuthContext'
import { SUBJECT_OPTIONS } from '../data/mockData'
import { cn, firstName } from '../lib/utils'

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

export default function Profile() {
  const { profile, user, updateProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const [form, setForm] = useState({
    photoDataUrl: profile?.photoDataUrl || '',
    fullName: profile?.fullName || user?.fullName || '',
    fatherName: profile?.fatherName || '',
    college: profile?.college || '',
    university: profile?.university || '',
    collegeCode: profile?.collegeCode || '',
    branch: profile?.branch || '',
    year: profile?.year || '',
    semester: profile?.semester || '',
    section: profile?.section || '',
    email: profile?.email || user?.email || '',
    mobile: profile?.mobile || user?.mobile || '',
    subjects: profile?.subjects || [],
  })

  const startEdit = () => {
    setForm({
      photoDataUrl: profile?.photoDataUrl || '',
      fullName: profile?.fullName || user?.fullName || '',
      fatherName: profile?.fatherName || '',
      college: profile?.college || '',
      university: profile?.university || '',
      collegeCode: profile?.collegeCode || '',
      branch: profile?.branch || '',
      year: profile?.year || '',
      semester: profile?.semester || '',
      section: profile?.section || '',
      email: profile?.email || user?.email || '',
      mobile: profile?.mobile || user?.mobile || '',
      subjects: profile?.subjects || [],
    })
    setEditing(true)
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    updateProfile({
      ...form,
      profileComplete: true,
    })
    setEditing(false)
    setToast('Profile saved successfully.')
  }

  const toggleSubject = (subject: string) => {
    setForm((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter((s) => s !== subject)
        : [...prev.subjects, subject],
    }))
  }

  const onPhoto = (file?: File | null) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setForm((prev) => ({ ...prev, photoDataUrl: String(reader.result || '') }))
    }
    reader.readAsDataURL(file)
  }

  if (!profile) {
    return (
      <div className="animate-slide-up">
        <PageHeader title="Profile" subtitle="Complete your profile to personalise CampusOS." />
        <Card>
          <p className="text-sm text-slate-500">No profile found. Please finish profile setup.</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Profile"
        subtitle="Your academic identity across CampusOS."
        actions={
          editing ? (
            <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>
              <X className="h-4 w-4" />
              Cancel
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={startEdit}>
              <Pencil className="h-4 w-4" />
              Edit Profile
            </button>
          )
        }
      />

      {!editing ? (
        <div className="space-y-5">
          <Card className="overflow-hidden !p-0">
            <div className="bg-gradient-to-br from-navy-900 via-navy-800 to-indigo-900 px-6 py-8 text-white">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white/10 text-2xl font-bold">
                  {profile.photoDataUrl ? (
                    <img
                      src={profile.photoDataUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    firstName(profile.fullName).charAt(0)
                  )}
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold">{profile.fullName}</h2>
                  <p className="mt-1 text-sm text-slate-300">
                    {profile.branch} · {profile.year} · Section {profile.section}
                  </p>
                  <p className="mt-1 text-sm text-blue-200">{profile.college}</p>
                </div>
              </div>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-2">
              <Info label="Father's name" value={profile.fatherName} />
              <Info label="University" value={profile.university} />
              <Info label="College code" value={profile.collegeCode} />
              <Info label="Semester" value={profile.semester} />
              <Info
                label="Email"
                value={profile.email}
                icon={<Mail className="h-4 w-4 text-campus-blue" />}
              />
              <Info
                label="Mobile"
                value={profile.mobile}
                icon={<Phone className="h-4 w-4 text-campus-blue" />}
              />
            </div>
          </Card>

          <Card>
            <h3 className="section-title">Enrolled subjects</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.subjects.map((s) => (
                <span key={s} className="badge-blue">
                  {s}
                </span>
              ))}
            </div>
          </Card>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-5">
          <Card>
            <div className="mb-4 flex items-center gap-4">
              <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-accent-gradient text-2xl font-bold text-white">
                {form.photoDataUrl ? (
                  <img src={form.photoDataUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  firstName(form.fullName).charAt(0)
                )}
                <label className="absolute inset-0 flex cursor-pointer items-center justify-center bg-navy-950/40 opacity-0 transition hover:opacity-100">
                  <Camera className="h-5 w-5 text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onPhoto(e.target.files?.[0])}
                  />
                </label>
              </div>
              <div>
                <p className="font-semibold text-navy-900 dark:text-white">Profile photo</p>
                <p className="text-xs text-slate-500">Click the avatar to change</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Full name"
                value={form.fullName}
                onChange={(v) => setForm((f) => ({ ...f, fullName: v }))}
              />
              <Field
                label="Father's name"
                value={form.fatherName}
                onChange={(v) => setForm((f) => ({ ...f, fatherName: v }))}
              />
              <Field
                label="College"
                value={form.college}
                onChange={(v) => setForm((f) => ({ ...f, college: v }))}
              />
              <Field
                label="University"
                value={form.university}
                onChange={(v) => setForm((f) => ({ ...f, university: v }))}
              />
              <Field
                label="College code"
                value={form.collegeCode}
                onChange={(v) => setForm((f) => ({ ...f, collegeCode: v }))}
              />
              <div>
                <label className="label">Branch</label>
                <select
                  className="input-field"
                  value={form.branch}
                  onChange={(e) => setForm((f) => ({ ...f, branch: e.target.value }))}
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
                  onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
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
                  onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))}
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
                  onChange={(e) => setForm((f) => ({ ...f, section: e.target.value }))}
                >
                  {SECTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <Field
                label="Email"
                value={form.email}
                onChange={(v) => setForm((f) => ({ ...f, email: v }))}
                type="email"
              />
              <Field
                label="Mobile"
                value={form.mobile}
                onChange={(v) => setForm((f) => ({ ...f, mobile: v }))}
              />
            </div>
          </Card>

          <Card>
            <h3 className="section-title">Subjects</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {SUBJECT_OPTIONS.map((s) => {
                const active = form.subjects.includes(s)
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSubject(s)}
                    className={cn(
                      'rounded-xl px-3 py-1.5 text-sm font-medium transition',
                      active
                        ? 'bg-campus-blue text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-navy-900 dark:text-slate-300',
                    )}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
          </Card>

          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            Save Profile
          </button>
        </form>
      )}

      {toast && <Toast message={toast} onClose={() => setToast(null)} variant="success" />}
    </div>
  )
}

function Info({
  label,
  value,
  icon,
}: {
  label: string
  value: string
  icon?: ReactNode
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-navy-900 dark:text-white">
        {icon}
        {value || '—'}
      </p>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        type={type}
        className="input-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </div>
  )
}
