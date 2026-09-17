import { Bell, CheckCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Card, PageHeader, Tabs } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { useAppData } from '../context/AppDataContext'
import { cn } from '../lib/utils'
import type { NotificationCategory } from '../types'

const categoryStyles: Record<NotificationCategory, string> = {
  academic: 'badge-blue',
  assignments: 'badge-amber',
  attendance: 'badge-green',
  exams: 'badge-violet',
  resources: 'badge-blue',
}

const CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'academic', label: 'Academic' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'exams', label: 'Exams' },
  { id: 'resources', label: 'Resources' },
]

export default function Notifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData()
  const [tab, setTab] = useState('all')

  const filtered = useMemo(() => {
    if (tab === 'all') return notifications
    return notifications.filter((n) => n.category === tab)
  }, [notifications, tab])

  const unread = notifications.filter((n) => !n.read).length

  const tabs = CATEGORIES.map((c) => ({
    ...c,
    count:
      c.id === 'all'
        ? notifications.length
        : notifications.filter((n) => n.category === c.id).length,
  }))

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Notifications"
        subtitle="Academic alerts, deadlines, and campus updates in one inbox."
        actions={
          unread > 0 ? (
            <button type="button" className="btn-secondary" onClick={markAllNotificationsRead}>
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </button>
          ) : undefined
        }
      />

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {filtered.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You are all caught up. New alerts will appear here."
          icon={<Bell className="h-6 w-6" />}
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((n) => (
            <li key={n.id}>
              <Card
                className={cn(
                  !n.read &&
                    'border-blue-100 bg-blue-50/50 dark:border-blue-900/40 dark:bg-blue-950/20',
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-navy-900 dark:text-white">{n.title}</h3>
                      <span className={categoryStyles[n.category]}>{n.category}</span>
                      {!n.read && <span className="badge-blue">New</span>}
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{n.message}</p>
                    <p className="mt-2 text-xs text-slate-400">{n.time}</p>
                  </div>
                  {!n.read && (
                    <button
                      type="button"
                      className="btn-ghost shrink-0 text-campus-blue"
                      onClick={() => markNotificationRead(n.id)}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
