import {
  BookOpen,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Card, PageHeader, Tabs } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { useAppData } from '../context/AppDataContext'
import { cn, daysUntil, formatDisplayDate } from '../lib/utils'
import type { Exam } from '../types'

function buildMonthGrid(year: number, month: number) {
  const first = new Date(year, month, 1)
  const startPad = (first.getDay() + 6) % 7 // Monday-first
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: Array<{ date: Date | null }> = []
  for (let i = 0; i < startPad; i++) cells.push({ date: null })
  for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(year, month, d) })
  while (cells.length % 7 !== 0) cells.push({ date: null })
  return cells
}

function toKey(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function Exams() {
  const { exams } = useAppData()
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const upcoming = useMemo(
    () =>
      exams
        .filter((e) => !e.past)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [exams],
  )

  const past = useMemo(
    () =>
      exams
        .filter((e) => e.past)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [exams],
  )

  const list = tab === 'upcoming' ? upcoming : past

  const examByDate = useMemo(() => {
    const map = new Map<string, Exam[]>()
    exams.forEach((exam) => {
      const arr = map.get(exam.date) || []
      arr.push(exam)
      map.set(exam.date, arr)
    })
    return map
  }, [exams])

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth])

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })

  const selectedExams = selectedDate ? examByDate.get(selectedDate) || [] : []

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(next.getFullYear())
    setViewMonth(next.getMonth())
  }

  return (
    <div className="animate-slide-up space-y-6">
      <PageHeader
        title="Exam Tracker"
        subtitle="Countdown to papers, venues, and your exam calendar."
      />

      <Card>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="section-title">Exam Calendar</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Highlighted days have scheduled examinations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-xl border border-slate-200 p-2 hover:bg-slate-50 dark:border-navy-600 dark:hover:bg-navy-700"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="min-w-[140px] text-center text-sm font-semibold text-navy-900 dark:text-white">
              {monthLabel}
            </p>
            <button
              type="button"
              className="rounded-xl border border-slate-200 p-2 hover:bg-slate-50 dark:border-navy-600 dark:hover:bg-navy-700"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell, idx) => {
            if (!cell.date) {
              return <div key={`empty-${idx}`} className="aspect-square rounded-xl" />
            }
            const key = toKey(cell.date)
            const hasExam = examByDate.has(key)
            const isToday = key === toKey(today)
            const isSelected = selectedDate === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDate(isSelected ? null : key)}
                className={cn(
                  'relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm font-semibold transition',
                  isSelected
                    ? 'bg-navy-800 text-white dark:bg-campus-blue'
                    : hasExam
                      ? 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-200'
                      : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-700',
                  isToday && !isSelected && 'ring-2 ring-campus-blue/40',
                )}
              >
                {cell.date.getDate()}
                {hasExam && (
                  <span
                    className={cn(
                      'mt-0.5 h-1.5 w-1.5 rounded-full',
                      isSelected ? 'bg-white' : 'bg-campus-indigo',
                    )}
                  />
                )}
              </button>
            )
          })}
        </div>

        {selectedDate && (
          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4 dark:border-navy-700 dark:bg-navy-900/40">
            <p className="text-sm font-semibold text-navy-900 dark:text-white">
              {formatDisplayDate(selectedDate)}
            </p>
            {selectedExams.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">No exams on this date.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {selectedExams.map((exam) => (
                  <li
                    key={exam.id}
                    className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm dark:bg-navy-800"
                  >
                    <span className="badge-violet">{exam.type}</span>
                    <span className="font-medium text-navy-900 dark:text-white">
                      {exam.subject}
                    </span>
                    <span className="text-slate-500">· {exam.time}</span>
                    <span className="text-slate-500">· {exam.venue}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Card>

      <Tabs
        tabs={[
          { id: 'upcoming', label: 'Upcoming', count: upcoming.length },
          { id: 'past', label: 'Past', count: past.length },
        ]}
        active={tab}
        onChange={(id) => setTab(id as 'upcoming' | 'past')}
      />

      {list.length === 0 ? (
        <EmptyState
          title={tab === 'upcoming' ? 'No upcoming exams' : 'No past exams'}
          description={
            tab === 'upcoming'
              ? 'You are clear for now. New papers will appear here when scheduled.'
              : 'Completed examinations will be listed here for reference.'
          }
          icon={<BookOpen className="h-6 w-6" />}
        />
      ) : (
        <div className="space-y-4">
          {list.map((exam) => {
            const days = daysUntil(exam.date)
            return (
              <Card key={exam.id} className="overflow-hidden !p-0">
                <div className="flex flex-col sm:flex-row">
                  <div
                    className={cn(
                      'flex shrink-0 flex-col items-center justify-center px-6 py-5 text-center sm:w-36',
                      tab === 'upcoming'
                        ? 'bg-gradient-to-br from-navy-800 to-indigo-900 text-white'
                        : 'bg-slate-100 text-slate-700 dark:bg-navy-900 dark:text-slate-300',
                    )}
                  >
                    {tab === 'upcoming' ? (
                      <>
                        <p className="font-display text-3xl font-bold">
                          {String(days < 0 ? 0 : days).padStart(2, '0')}
                        </p>
                        <p className="mt-1 text-xs font-medium uppercase tracking-wide opacity-80">
                          {days === 0 ? 'Today' : days === 1 ? 'Day left' : 'Days left'}
                        </p>
                      </>
                    ) : (
                      <>
                        <CalendarClock className="h-6 w-6" />
                        <p className="mt-2 text-xs font-semibold">Completed</p>
                      </>
                    )}
                  </div>
                  <div className="flex-1 p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge-violet">{exam.type}</span>
                      <span className="badge-blue">{exam.subject}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-navy-900 dark:text-white">
                      {exam.title}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarClock className="h-4 w-4 text-campus-blue" />
                        {formatDisplayDate(exam.date)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-campus-blue" />
                        {exam.time}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-campus-blue" />
                        {exam.venue}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
