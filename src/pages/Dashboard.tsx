import { format, parseISO } from 'date-fns'
import {
  Bell,
  BookOpen,
  CalendarClock,
  ClipboardList,
  Clock,
  FileText,
  MapPin,
  Percent,
  Target,
  TrendingUp,
} from 'lucide-react'
import { Loader2, RefreshCw } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, ProgressBar, StatCard } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppDataContext'
import { profileAvatarSrc } from '../lib/avatar'
import { calcPercent, subjectProgressPercent } from '../data/mockData'
import {
  cn,
  daysUntil,
  firstName,
  formatDisplayDate,
  greetingForNow,
  todayWeekday,
} from '../lib/utils'
import type { TimetableClass } from '../types'

function timeToMinutes(time: string) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + (m || 0)
}

function findNextClass(classes: TimetableClass[]) {
  const now = new Date()
  const mins = now.getHours() * 60 + now.getMinutes()
  const upcoming = classes
    .filter((c) => timeToMinutes(c.startTime) > mins)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
  return upcoming[0] || null
}

const categoryStyles: Record<string, string> = {
  academic: 'badge-blue',
  assignments: 'badge-amber',
  attendance: 'badge-green',
  exams: 'badge-violet',
  resources: 'badge-blue',
}

export default function Dashboard() {
  const { profile, user, profileLoadError, refreshProfile, authReady } = useAuth()
  const {
    timetable,
    assignments,
    attendance,
    exams,
    progress,
    notifications,
    myResources,
  } = useAppData()

  const name = firstName(profile?.fullName || user?.fullName)
  const greeting = greetingForNow()
  const weekday = todayWeekday()
  const avatar = profileAvatarSrc(profile)
  const semesterSubjects = useMemo(
    () =>
      (profile?.subjects ?? []).filter(
        (s) => !profile?.semester || s.semester === profile.semester,
      ),
    [profile?.subjects, profile?.semester],
  )

  const todayClasses = useMemo(() => {
    if (weekday === 'Sunday') return [] as TimetableClass[]
    return timetable
      .filter((c) => c.day === weekday)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
  }, [timetable, weekday])

  const nextClass = useMemo(() => findNextClass(todayClasses), [todayClasses])

  const pendingAssignments = useMemo(
    () => assignments.filter((a) => a.status === 'pending'),
    [assignments],
  )

  const attendanceAvg = useMemo(() => {
    if (attendance.length === 0) return 0
    const sum = attendance.reduce((acc, s) => acc + calcPercent(s.attended, s.total), 0)
    return Math.round(sum / attendance.length)
  }, [attendance])

  const upcomingExam = useMemo(() => {
    const upcoming = exams
      .filter((e) => !e.past && daysUntil(e.date) >= 0)
      .sort((a, b) => a.date.localeCompare(b.date))
    return upcoming[0] || null
  }, [exams])

  const semesterProgress = useMemo(() => {
    if (progress.length === 0) return 0
    const sum = progress.reduce((acc, s) => acc + subjectProgressPercent(s), 0)
    return Math.round(sum / progress.length)
  }, [progress])

  const attendanceChart = useMemo(
    () =>
      attendance.map((s) => ({
        name: s.subject
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 4),
        full: s.subject,
        percent: calcPercent(s.attended, s.total),
      })),
    [attendance],
  )

  const recentResources = useMemo(
    () =>
      [...myResources].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)).slice(0, 4),
    [myResources],
  )

  const recentNotifications = useMemo(() => notifications.slice(0, 5), [notifications])

  const nowMins = new Date().getHours() * 60 + new Date().getMinutes()

  if (!authReady) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-campus-blue" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {profileLoadError && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <span>{profileLoadError}</span>
          <button type="button" className="btn-secondary shrink-0" onClick={() => void refreshProfile()}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-indigo-900 p-5 text-white shadow-card sm:p-7">
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-blue-400/20 blur-2xl" />
            <p className="text-sm font-medium text-blue-200">
              {format(new Date(), 'EEEE, d MMMM yyyy')}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              {greeting}, {name} 👋
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              {profile?.branch
                ? `${profile.branch} · ${profile.year} · ${profile.semester} · Section ${profile.section}`
                : 'Your academic day at a glance.'}
              {profile?.college ? ` · ${profile.college}` : ''}
            </p>
          </div>
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/10 text-2xl font-bold ring-2 ring-white/20">
            {avatar ? (
              <img src={avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              (profile?.fullName || name).charAt(0).toUpperCase()
            )}
          </div>
        </div>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="section-title">My Subjects</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {profile?.semester ? `Enrolled this semester (${profile.semester})` : 'Your enrolled courses'}
            </p>
          </div>
          <BookOpen className="h-5 w-5 text-campus-blue" />
        </div>
        {semesterSubjects.length === 0 ? (
          <EmptyState
            title="No subjects yet"
            description="Add subjects in Profile Setup or edit your profile."
            icon={<BookOpen className="h-6 w-6" />}
            className="!py-8"
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {semesterSubjects.map((s) => (
              <li
                key={`${s.subjectCode}-${s.subjectName}`}
                className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 dark:border-navy-700 dark:bg-navy-900/40"
              >
                <p className="font-semibold text-navy-900 dark:text-white">{s.subjectName}</p>
                <p className="mt-1 font-mono text-sm text-campus-blue">{s.subjectCode}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Today's Classes"
          value={String(todayClasses.length)}
          hint={weekday === 'Sunday' ? 'Enjoy your Sunday break' : `On ${weekday}`}
          icon={<CalendarClock className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          label="Next Class"
          value={nextClass ? nextClass.subject.split(' ').slice(0, 2).join(' ') : '—'}
          hint={
            nextClass
              ? `${nextClass.startTime} · ${nextClass.room}`
              : todayClasses.length
                ? 'No more classes today'
                : 'Nothing scheduled'
          }
          icon={<Clock className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Pending Assignments"
          value={String(pendingAssignments.length)}
          hint={
            pendingAssignments.length
              ? `Next due ${formatDisplayDate(
                  [...pendingAssignments].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]
                    .dueDate,
                )}`
              : 'All caught up'
          }
          icon={<ClipboardList className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          label="Attendance %"
          value={`${attendanceAvg}%`}
          hint="Average across subjects"
          icon={<Percent className="h-5 w-5" />}
          accent={attendanceAvg >= 75 ? 'emerald' : 'rose'}
        />
        <StatCard
          label="Upcoming Exam"
          value={
            upcomingExam
              ? upcomingExam.subject.split(' ').slice(0, 2).join(' ')
              : 'None'
          }
          hint={
            upcomingExam
              ? `${formatDisplayDate(upcomingExam.date)} · ${daysUntil(upcomingExam.date)} days`
              : 'No upcoming exams'
          }
          icon={<BookOpen className="h-5 w-5" />}
          accent="violet"
        />
        <StatCard
          label="Semester Progress"
          value={`${semesterProgress}%`}
          hint="Syllabus topics completed"
          icon={<TrendingUp className="h-5 w-5" />}
          accent="emerald"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="section-title">Today&apos;s Schedule</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {weekday === 'Sunday' ? 'No regular classes on Sunday' : `${weekday}'s timetable`}
              </p>
            </div>
            <Link to="/app/timetable" className="text-sm font-semibold text-campus-blue hover:underline">
              View all
            </Link>
          </div>

          {todayClasses.length === 0 ? (
            <EmptyState
              title="No classes today"
              description="Take a breather or catch up on pending assignments."
              icon={<CalendarClock className="h-6 w-6" />}
              className="!py-10"
            />
          ) : (
            <ul className="space-y-3">
              {todayClasses.map((cls) => {
                const start = timeToMinutes(cls.startTime)
                const end = timeToMinutes(cls.endTime)
                const isLive = nowMins >= start && nowMins < end
                const isPast = nowMins >= end
                return (
                  <li
                    key={cls.id}
                    className={cn(
                      'flex flex-col gap-2 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between',
                      isLive
                        ? 'border-campus-blue/40 bg-blue-50/80 dark:border-blue-500/40 dark:bg-blue-950/30'
                        : 'border-slate-100 bg-slate-50/70 dark:border-navy-700 dark:bg-navy-900/40',
                      isPast && 'opacity-60',
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-navy-900 dark:text-white">
                          {cls.subject}
                        </p>
                        {isLive && <span className="badge-blue">Live</span>}
                        {isPast && <span className="badge text-slate-500">Done</span>}
                      </div>
                      <p className="mt-1 text-sm text-slate-500">
                        {cls.faculty} · {cls.room}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                      <Clock className="h-4 w-4 text-campus-blue" />
                      {cls.startTime} – {cls.endTime}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="section-title">Semester Progress</h2>
              <p className="mt-0.5 text-sm text-slate-500">Overall syllabus completion</p>
            </div>
            <Target className="h-5 w-5 text-campus-blue" />
          </div>
          <div className="mb-4">
            <div className="mb-2 flex items-end justify-between">
              <span className="font-display text-3xl font-bold text-navy-900 dark:text-white">
                {semesterProgress}%
              </span>
              <span className="text-xs text-slate-500">Target 100%</span>
            </div>
            <ProgressBar value={semesterProgress} color="bg-gradient-to-r from-blue-500 to-indigo-500" />
          </div>
          <div className="space-y-3">
            {progress.slice(0, 4).map((sp) => {
              const pct = subjectProgressPercent(sp)
              return (
                <div key={sp.subject}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {sp.subject}
                    </span>
                    <span className="text-slate-500">{pct}%</span>
                  </div>
                  <ProgressBar
                    value={pct}
                    color={
                      pct >= 70
                        ? 'bg-emerald-500'
                        : pct >= 40
                          ? 'bg-campus-blue'
                          : 'bg-amber-500'
                    }
                  />
                </div>
              )
            })}
          </div>
          <Link
            to="/app/progress"
            className="mt-4 inline-block text-sm font-semibold text-campus-blue hover:underline"
          >
            Open progress tracker →
          </Link>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="section-title">Attendance overview</h2>
              <p className="mt-0.5 text-sm text-slate-500">Subject-wise percentage</p>
            </div>
            <Link to="/app/attendance" className="text-sm font-semibold text-campus-blue hover:underline">
              Details
            </Link>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceChart} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  formatter={(value) => [`${value ?? 0}%`, 'Attendance']}
                  labelFormatter={(_, payload) =>
                    String(payload?.[0]?.payload?.full ?? '')
                  }
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="percent" fill="#2563eb" radius={[8, 8, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="section-title">Upcoming exam</h2>
              <p className="mt-0.5 text-sm text-slate-500">Next paper on your calendar</p>
            </div>
            <Link to="/app/exams" className="text-sm font-semibold text-campus-blue hover:underline">
              All exams
            </Link>
          </div>
          {upcomingExam ? (
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-5 dark:border-violet-900/50 dark:from-violet-950/40 dark:to-indigo-950/30">
              <span className="badge-violet">{upcomingExam.type}</span>
              <h3 className="mt-3 font-display text-xl font-bold text-navy-900 dark:text-white">
                {upcomingExam.subject}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {upcomingExam.title}
              </p>
              <div className="mt-4 grid gap-2 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-violet-600" />
                  {formatDisplayDate(upcomingExam.date)}
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-violet-600" />
                  {upcomingExam.time}
                </p>
                <p className="flex items-center gap-2 sm:col-span-2">
                  <MapPin className="h-4 w-4 text-violet-600" />
                  {upcomingExam.venue}
                </p>
              </div>
              <p className="mt-4 text-sm font-semibold text-violet-700 dark:text-violet-300">
                {daysUntil(upcomingExam.date) === 0
                  ? 'Exam is today'
                  : `${daysUntil(upcomingExam.date)} days remaining`}
              </p>
            </div>
          ) : (
            <EmptyState
              title="No upcoming exams"
              description="You're clear for now. Check past papers anytime."
              className="!py-10"
            />
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="section-title">Recent Resources</h2>
              <p className="mt-0.5 text-sm text-slate-500">Your latest uploads</p>
            </div>
            <Link to="/app/resources" className="text-sm font-semibold text-campus-blue hover:underline">
              My resources
            </Link>
          </div>
          {recentResources.length === 0 ? (
            <EmptyState
              title="No resources yet"
              description="Upload notes or PYQs to see them here."
              icon={<FileText className="h-6 w-6" />}
              className="!py-10"
            />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-navy-700">
              {recentResources.map((r) => (
                <li key={r.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-campus-blue dark:bg-navy-700">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-navy-900 dark:text-white">
                      {r.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {r.subject} · {r.type} · {r.size}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">
                    {format(parseISO(r.uploadedAt), 'd MMM')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="section-title">Recent Notifications</h2>
              <p className="mt-0.5 text-sm text-slate-500">Stay on top of campus updates</p>
            </div>
            <Link
              to="/app/notifications"
              className="text-sm font-semibold text-campus-blue hover:underline"
            >
              View all
            </Link>
          </div>
          {recentNotifications.length === 0 ? (
            <EmptyState
              title="Inbox is quiet"
              description="New academic alerts will show up here."
              icon={<Bell className="h-6 w-6" />}
              className="!py-10"
            />
          ) : (
            <ul className="space-y-3">
              {recentNotifications.map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    'rounded-xl border px-3.5 py-3',
                    n.read
                      ? 'border-slate-100 bg-white dark:border-navy-700 dark:bg-navy-900/30'
                      : 'border-blue-100 bg-blue-50/60 dark:border-blue-900/40 dark:bg-blue-950/20',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-navy-900 dark:text-white">{n.title}</p>
                    <span className={categoryStyles[n.category] || 'badge-blue'}>
                      {n.category}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{n.message}</p>
                  <p className="mt-2 text-xs text-slate-400">{n.time}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {pendingAssignments.length > 0 && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="section-title">Pending assignments</h2>
              <p className="mt-0.5 text-sm text-slate-500">Deadlines coming up</p>
            </div>
            <Link
              to="/app/assignments"
              className="text-sm font-semibold text-campus-blue hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...pendingAssignments]
              .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
              .slice(0, 3)
              .map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 p-4 dark:border-navy-700 dark:bg-navy-900/40"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        a.priority === 'high' && 'badge-red',
                        a.priority === 'medium' && 'badge-amber',
                        a.priority === 'low' && 'badge-green',
                      )}
                    >
                      {a.priority}
                    </span>
                    <span className="text-xs text-slate-400">
                      Due {formatDisplayDate(a.dueDate)}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold text-navy-900 dark:text-white">{a.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{a.subject}</p>
                </div>
              ))}
          </div>
        </Card>
      )}
    </div>
  )
}
