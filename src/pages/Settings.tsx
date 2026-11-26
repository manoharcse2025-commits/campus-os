import {
  Bell,
  Eye,
  GraduationCap,
  Lock,
  LogOut,
  Moon,
  Sun,
  User,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, PageHeader } from '../components/ui/Card'
import { Toast } from '../components/ui/Toast'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { cn } from '../lib/utils'

const NOTIF_KEY = 'campusos_notif_prefs'

type NotifPrefs = {
  assignments: boolean
  attendance: boolean
  exams: boolean
  academic: boolean
  resources: boolean
}

const defaultNotifs: NotifPrefs = {
  assignments: true,
  attendance: true,
  exams: true,
  academic: true,
  resources: false,
}

function loadNotifs(): NotifPrefs {
  try {
    return { ...defaultNotifs, ...JSON.parse(localStorage.getItem(NOTIF_KEY) || '{}') }
  } catch {
    return defaultNotifs
  }
}

export default function Settings() {
  const { profile, user, logout, updateProfile, changePassword } = useAuth()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const [toast, setToast] = useState<string | null>(null)

  const [prefs, setPrefs] = useState({
    year: profile?.year || '2nd Year',
    semester: profile?.semester || '3rd Semester',
    section: profile?.section || 'A',
  })

  const [notifs, setNotifs] = useState<NotifPrefs>(loadNotifs)
  const [privacyShare, setPrivacyShare] = useState(() => {
    return localStorage.getItem('campusos_privacy_share') !== 'false'
  })

  const [password, setPassword] = useState({
    current: '',
    next: '',
    confirm: '',
  })

  useEffect(() => {
    if (profile) {
      setPrefs({
        year: profile.year,
        semester: profile.semester,
        section: profile.section,
      })
    }
  }, [profile])

  const toggleNotif = (key: keyof NotifPrefs) => {
    setNotifs((n) => {
      const next = { ...n, [key]: !n[key] }
      localStorage.setItem(NOTIF_KEY, JSON.stringify(next))
      return next
    })
  }

  return (
    <div className="animate-slide-up space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Manage account preferences, notifications, and appearance."
      />

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <User className="h-5 w-5 text-campus-blue" />
          <h2 className="section-title">Account</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <ReadOnly label="Full name" value={profile?.fullName || user?.fullName || '—'} />
          <ReadOnly label="Email" value={profile?.email || user?.email || '—'} />
          <ReadOnly label="Mobile" value={profile?.mobile || user?.mobile || '—'} />
          <ReadOnly label="College" value={profile?.college || '—'} />
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-campus-blue" />
          <h2 className="section-title">Academic Preferences</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label">Preferred year view</label>
            <select
              className="input-field"
              value={prefs.year}
              onChange={(e) => setPrefs((p) => ({ ...p, year: e.target.value }))}
            >
              {['1st Year', '2nd Year', '3rd Year', '4th Year'].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Semester focus</label>
            <select
              className="input-field"
              value={prefs.semester}
              onChange={(e) => setPrefs((p) => ({ ...p, semester: e.target.value }))}
            >
              {[
                '1st Semester',
                '2nd Semester',
                '3rd Semester',
                '4th Semester',
                '5th Semester',
                '6th Semester',
                '7th Semester',
                '8th Semester',
              ].map((s) => (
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
              value={prefs.section}
              onChange={(e) => setPrefs((p) => ({ ...p, section: e.target.value }))}
            >
              {['A', 'B', 'C', 'D'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          className="btn-secondary mt-4"
          onClick={() => {
            updateProfile(prefs)
            setToast('Academic preferences saved to your profile.')
          }}
        >
          Save preferences
        </button>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <Bell className="h-5 w-5 text-campus-blue" />
          <h2 className="section-title">Notification Preferences</h2>
        </div>
        <ul className="space-y-3">
          {(
            [
              ['assignments', 'Assignment reminders'],
              ['attendance', 'Attendance alerts'],
              ['exams', 'Exam countdowns'],
              ['academic', 'Academic updates'],
              ['resources', 'New library resources'],
            ] as const
          ).map(([key, label]) => (
            <li
              key={key}
              className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 dark:border-navy-700"
            >
              <span className="text-sm font-medium text-navy-800 dark:text-slate-200">
                {label}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={notifs[key]}
                onClick={() => toggleNotif(key)}
                className={cn(
                  'relative h-6 w-11 rounded-full transition',
                  notifs[key] ? 'bg-campus-blue' : 'bg-slate-300 dark:bg-navy-600',
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition',
                    notifs[key] ? 'left-5' : 'left-0.5',
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          {theme === 'dark' ? (
            <Moon className="h-5 w-5 text-campus-blue" />
          ) : (
            <Sun className="h-5 w-5 text-campus-blue" />
          )}
          <h2 className="section-title">Theme</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={cn(
              'flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition',
              theme === 'light'
                ? 'border-campus-blue bg-blue-50 text-campus-blue dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-navy-600',
            )}
          >
            <Sun className="h-4 w-4" />
            Light
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={cn(
              'flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition',
              theme === 'dark'
                ? 'border-campus-blue bg-blue-50 text-campus-blue dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-navy-600',
            )}
          >
            <Moon className="h-4 w-4" />
            Dark
          </button>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <Lock className="h-5 w-5 text-campus-blue" />
          <h2 className="section-title">Password</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label">Current password</label>
            <input
              type="password"
              className="input-field"
              value={password.current}
              onChange={(e) => setPassword((p) => ({ ...p, current: e.target.value }))}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="label">New password</label>
            <input
              type="password"
              className="input-field"
              value={password.next}
              onChange={(e) => setPassword((p) => ({ ...p, next: e.target.value }))}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input
              type="password"
              className="input-field"
              value={password.confirm}
              onChange={(e) => setPassword((p) => ({ ...p, confirm: e.target.value }))}
              placeholder="••••••••"
            />
          </div>
        </div>
        <button
          type="button"
          className="btn-secondary mt-4"
          onClick={() => {
            void (async () => {
              if (!password.current || !password.next) {
                setToast('Please fill in all password fields.')
                return
              }
              if (password.next !== password.confirm) {
                setToast('New password and confirmation do not match.')
                return
              }
              const result = await changePassword(password.current, password.next)
              if (!result.ok) {
                setToast(result.error || 'Could not update password.')
                return
              }
              setPassword({ current: '', next: '', confirm: '' })
              setToast('Password updated successfully.')
            })()
          }}
        >
          Update password
        </button>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <Eye className="h-5 w-5 text-campus-blue" />
          <h2 className="section-title">Privacy</h2>
        </div>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Your profile and academic records are stored securely in your Supabase account. Resource
          sharing preferences below apply to library features on this device.
        </p>
        <label className="mt-4 flex items-center gap-3 text-sm text-navy-800 dark:text-slate-200">
          <input
            type="checkbox"
            checked={privacyShare}
            onChange={(e) => {
              setPrivacyShare(e.target.checked)
              localStorage.setItem('campusos_privacy_share', String(e.target.checked))
            }}
            className="h-4 w-4 rounded text-campus-blue"
          />
          Show my name on shared library contributions
        </label>
      </Card>

      <Card className="border-rose-100 dark:border-rose-900/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="section-title text-rose-700 dark:text-rose-300">Logout</h2>
            <p className="mt-1 text-sm text-slate-500">
              Sign out of CampusOS on this device.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary !bg-rose-600"
            onClick={() => {
              void logout().then(() => navigate('/login'))
            }}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </Card>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  )
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="label">{label}</p>
      <p className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm font-medium text-navy-900 dark:border-navy-700 dark:bg-navy-900 dark:text-white">
        {value}
      </p>
    </div>
  )
}
