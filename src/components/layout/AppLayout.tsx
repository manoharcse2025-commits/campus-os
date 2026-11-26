import {
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useAppData } from '../../context/AppDataContext'
import { profileAvatarSrc } from '../../lib/avatar'
import { cn, firstName } from '../../lib/utils'

const navItems = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/timetable', label: 'Timetable', icon: CalendarDays },
  { to: '/app/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/app/attendance', label: 'Attendance', icon: GraduationCap },
  { to: '/app/notes', label: 'Notes & PYQs', icon: BookOpen },
  { to: '/app/exams', label: 'Exams', icon: ClipboardCheck },
  { to: '/app/progress', label: 'Progress', icon: LineChart },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/search', label: 'Smart Search', icon: Search },
]

const titles: Record<string, string> = {
  '/app/dashboard': 'Dashboard',
  '/app/timetable': 'My Timetable',
  '/app/assignments': 'Assignments',
  '/app/attendance': 'Attendance',
  '/app/notes': 'Notes & PYQs',
  '/app/resources': 'My Resources',
  '/app/library': 'Common Library',
  '/app/exams': 'Exam Tracker',
  '/app/progress': 'Progress Tracker',
  '/app/notifications': 'Notifications',
  '/app/search': 'Smart Search',
  '/app/profile': 'Profile',
  '/app/settings': 'Settings',
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { logout, profile, user } = useAuth()
  const navigate = useNavigate()
  const { notifications } = useAppData()
  const unread = notifications.filter((n) => !n.read).length

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-gradient text-white shadow-soft">
          <GraduationCap className="h-5 w-5" />
        </div>
        <div>
          <p className="font-display text-lg font-bold tracking-tight text-white">CampusOS</p>
          <p className="text-[11px] text-slate-400">Academic Workspace</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'bg-campus-blue text-white shadow-soft'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white',
              )
            }
          >
            <item.icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            <span className="flex-1">{item.label}</span>
            {item.to === '/app/notifications' && unread > 0 && (
              <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-white/10 px-3 py-4">
        <NavLink
          to="/app/profile"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white',
            )
          }
        >
          <User className="h-[18px] w-[18px]" />
          Profile
        </NavLink>
        <NavLink
          to="/app/settings"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white',
            )
          }
        >
          <Settings className="h-[18px] w-[18px]" />
          Settings
        </NavLink>
        <button
          type="button"
          onClick={() => {
            void logout().then(() => navigate('/login'))
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Logout
        </button>
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3">
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-accent-gradient text-sm font-bold text-white">
            {profileAvatarSrc(profile) ? (
              <img src={profileAvatarSrc(profile)!} alt="" className="h-full w-full object-cover" />
            ) : (
              firstName(profile?.fullName || user?.fullName).charAt(0)
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {profile?.fullName || user?.fullName}
            </p>
            <p className="truncate text-xs text-slate-400">
              {profile?.year || 'Student'} · {profile?.section ? `Sec ${profile.section}` : ''}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const { profile, user } = useAuth()
  const { notifications } = useAppData()
  const unread = notifications.filter((n) => !n.read).length
  const title = titles[location.pathname] || 'CampusOS'

  return (
    <div className="flex min-h-screen bg-[var(--bg)]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-navy-900 lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-navy-950/60"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          />
          <aside className="absolute inset-y-0 left-0 w-72 animate-slide-in-left bg-navy-900 shadow-card">
            <button
              type="button"
              className="absolute right-3 top-4 rounded-lg p-2 text-slate-300 hover:bg-white/10"
              onClick={() => setMobileOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur dark:border-navy-700 dark:bg-navy-900/90 sm:px-6">
          <button
            type="button"
            className="rounded-xl p-2 text-navy-800 hover:bg-slate-100 lg:hidden dark:text-white dark:hover:bg-navy-800"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-navy-900 dark:text-white sm:text-xl">
            {title}
          </h1>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <Link
              to="/app/search"
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-navy-800"
              aria-label="Smart Search"
            >
              <Search className="h-5 w-5" />
            </Link>
            <Link
              to="/app/search"
              className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 transition hover:border-campus-blue/40 hover:bg-white md:flex dark:border-navy-600 dark:bg-navy-800 dark:text-slate-400"
            >
              <Search className="h-4 w-4" />
              <span>Search CampusOS...</span>
            </Link>
            <Link
              to="/app/notifications"
              className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800"
            >
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
              )}
            </Link>
            <Link to="/app/profile" className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-100 dark:hover:bg-navy-800">
              <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-accent-gradient text-xs font-bold text-white">
                {profileAvatarSrc(profile) ? (
                  <img src={profileAvatarSrc(profile)!} alt="" className="h-full w-full object-cover" />
                ) : (
                  firstName(profile?.fullName || user?.fullName).charAt(0)
                )}
              </div>
              <span className="hidden text-sm font-semibold text-navy-800 sm:inline dark:text-white">
                {firstName(profile?.fullName || user?.fullName)}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
