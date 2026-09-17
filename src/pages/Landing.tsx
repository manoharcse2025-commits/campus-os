import {
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  LineChart,
  Search,
  ArrowRight,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const features = [
  {
    icon: CalendarDays,
    title: 'Timetable',
    desc: 'Build and manage your personal weekly schedule with special day overrides.',
  },
  {
    icon: ClipboardList,
    title: 'Assignments',
    desc: 'Track deadlines, priorities, and completion across every subject.',
  },
  {
    icon: GraduationCap,
    title: 'Attendance',
    desc: 'Monitor subject-wise percentages and stay above your target.',
  },
  {
    icon: BookOpen,
    title: 'Notes & PYQs',
    desc: 'Keep personal resources and explore a shared academic library.',
  },
  {
    icon: BookOpen,
    title: 'Exam Tracker',
    desc: 'Countdown to upcoming exams with calendar and venue details.',
  },
  {
    icon: LineChart,
    title: 'Progress',
    desc: 'Mark syllabus topics complete and watch semester progress grow.',
  },
  {
    icon: Bell,
    title: 'Notifications',
    desc: 'Stay informed about deadlines, attendance risks, and new resources.',
  },
  {
    icon: Search,
    title: 'Smart Search',
    desc: 'Search assignments, notes, exams, and schedule from one place.',
  },
]

const steps = [
  { n: '01', title: 'Create Account', desc: 'Register with email or mobile in under a minute.' },
  { n: '02', title: 'Set Up Profile', desc: 'Add college details and select your subjects.' },
  { n: '03', title: 'Manage Academics', desc: 'Track timetable, attendance, exams, and progress.' },
  { n: '04', title: 'Find Resources', desc: 'Upload notes or browse the common library.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-gradient text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold text-white">CampusOS</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/login" className="btn-ghost !text-slate-200 hover:!bg-white/10">
              Login
            </Link>
            <Link to="/register" className="btn-primary !py-2">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-hero-gradient text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.35),transparent_55%)]" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div className="animate-slide-up">
            <p className="mb-3 font-display text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
              CampusOS
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-[3.25rem]">
              Your Academic Life, Organized.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Manage your timetable, assignments, attendance, exams, progress and study resources
              from one academic workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary !bg-white !text-navy-900 !shadow-lg">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Login
              </Link>
            </div>
            <p className="mt-6 text-sm text-slate-300">
              B.Tech CSE Mini Project · Alpha Innovators
            </p>
          </div>

          <div className="animate-fade-in">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-md sm:p-4">
              <div className="rounded-2xl bg-slate-50 p-4 text-navy-900 shadow-inner dark:bg-navy-800 dark:text-white">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Student Dashboard</p>
                    <p className="font-display text-lg font-bold">Good Morning, Manohar</p>
                  </div>
                  <span className="badge-blue">2nd Year · Sem 3</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Today's Classes", value: '3', color: 'from-blue-500 to-indigo-600' },
                    { label: 'Next Class', value: 'DSA 10AM', color: 'from-indigo-500 to-violet-600' },
                    { label: 'Pending', value: '3 Tasks', color: 'from-amber-500 to-orange-500' },
                    { label: 'Attendance', value: '82%', color: 'from-emerald-500 to-teal-600' },
                  ].map((c) => (
                    <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-navy-600 dark:bg-navy-900">
                      <div className={`mb-2 h-1.5 w-10 rounded-full bg-gradient-to-r ${c.color}`} />
                      <p className="text-[11px] text-slate-500">{c.label}</p>
                      <p className="font-display text-base font-bold">{c.value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-xl bg-navy-900 p-3 text-white">
                  <p className="text-xs text-slate-300">Upcoming Exam</p>
                  <p className="font-semibold">DBMS · 20 September · 5 days left</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold text-navy-900 dark:text-white">
            Why CampusOS?
          </h2>
          <p className="mt-2 text-slate-500">
            Everything a student needs to stay on top of academics — in one place.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card group transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-campus-blue transition group-hover:bg-accent-gradient group-hover:text-white dark:bg-navy-700">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display font-semibold text-navy-900 dark:text-white">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-16 dark:border-navy-700 dark:bg-navy-900">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-bold text-navy-900 dark:text-white">
              How It Works
            </h2>
            <p className="mt-2 text-slate-500">Four simple steps to an organized semester.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="relative">
                <p className="font-display text-4xl font-extrabold text-blue-100 dark:text-navy-700">
                  {s.n}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-navy-900 dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="overflow-hidden rounded-3xl bg-hero-gradient p-8 text-white sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-blue-200">
                <Users className="h-5 w-5" />
                <span className="text-sm font-semibold">Alpha Innovators</span>
              </div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Ready to organize your semester?
              </h2>
              <p className="mt-2 max-w-xl text-slate-200">
                Create your CampusOS account and set up your academic profile in minutes.
              </p>
            </div>
            <Link to="/register" className="btn-primary !bg-white !text-navy-900 shrink-0">
              Create Account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-navy-950 py-10 text-slate-300 dark:border-navy-800">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-blue-400" />
              <span className="font-display text-lg font-bold text-white">CampusOS</span>
            </div>
            <p className="mt-2 max-w-sm text-sm text-slate-400">
              Smart Student Academic Management & Collaboration Portal. A B.Tech CSE mini project.
            </p>
          </div>
          <div className="text-sm">
            <p className="font-semibold text-white">Team</p>
            <p className="mt-2 text-slate-400">Manohar Yadav — 2503330100091</p>
            <p className="text-slate-400">Karunakar Mishra — 2503330100073</p>
          </div>
          <div className="text-sm">
            <p className="font-semibold text-white">Quick Links</p>
            <div className="mt-2 flex flex-col gap-1">
              <Link to="/login" className="hover:text-white">
                Login
              </Link>
              <Link to="/register" className="hover:text-white">
                Register
              </Link>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-6xl border-t border-white/10 px-4 pt-6 text-center text-xs text-slate-500 sm:px-6">
          © {new Date().getFullYear()} CampusOS · Alpha Innovators · All rights reserved.
        </div>
      </footer>
    </div>
  )
}
