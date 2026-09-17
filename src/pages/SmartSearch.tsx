import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Database,
  FileText,
  GraduationCap,
  LineChart,
  Search,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, PageHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { useAppData } from '../context/AppDataContext'
import { calcPercent, subjectProgressPercent } from '../data/mockData'
import { cn, formatDisplayDate } from '../lib/utils'

type Category =
  | 'all'
  | 'resources'
  | 'library'
  | 'assignments'
  | 'timetable'
  | 'attendance'
  | 'exams'
  | 'progress'

interface SearchHit {
  id: string
  category: Exclude<Category, 'all'>
  title: string
  subtitle: string
  href: string
}

const FILTERS: { id: Category; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'resources', label: 'My Resources' },
  { id: 'library', label: 'Library' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'timetable', label: 'Timetable' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'exams', label: 'Exams' },
  { id: 'progress', label: 'Progress' },
]

const categoryMeta: Record<
  Exclude<Category, 'all'>,
  { label: string; icon: typeof Search; color: string; hrefLabel: string }
> = {
  resources: {
    label: 'My Resources',
    icon: FileText,
    color: 'badge-blue',
    hrefLabel: 'Open resources',
  },
  library: {
    label: 'Library',
    icon: BookOpen,
    color: 'badge-violet',
    hrefLabel: 'Open library',
  },
  assignments: {
    label: 'Assignments',
    icon: ClipboardList,
    color: 'badge-amber',
    hrefLabel: 'Open assignments',
  },
  timetable: {
    label: 'Timetable',
    icon: CalendarDays,
    color: 'badge-blue',
    hrefLabel: 'Open timetable',
  },
  attendance: {
    label: 'Attendance',
    icon: GraduationCap,
    color: 'badge-green',
    hrefLabel: 'Open attendance',
  },
  exams: {
    label: 'Exams',
    icon: BookOpen,
    color: 'badge-violet',
    hrefLabel: 'Open exams',
  },
  progress: {
    label: 'Progress',
    icon: LineChart,
    color: 'badge-blue',
    hrefLabel: 'Open progress',
  },
}

export default function SmartSearch() {
  const {
    myResources,
    libraryResources,
    assignments,
    timetable,
    attendance,
    exams,
    progress,
  } = useAppData()

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Category>('all')

  const allHits = useMemo(() => {
    const hits: SearchHit[] = []

    myResources.forEach((r) => {
      hits.push({
        id: `res-${r.id}`,
        category: 'resources',
        title: r.title,
        subtitle: `${r.subject} · ${r.type} · ${r.size}`,
        href: '/app/resources',
      })
    })

    libraryResources.forEach((r) => {
      hits.push({
        id: `lib-${r.id}`,
        category: 'library',
        title: r.title,
        subtitle: `${r.subject} · ${r.year} · ${r.type}`,
        href: '/app/library',
      })
    })

    assignments.forEach((a) => {
      hits.push({
        id: `asg-${a.id}`,
        category: 'assignments',
        title: a.title,
        subtitle: `${a.subject} · Due ${formatDisplayDate(a.dueDate)} · ${a.priority}`,
        href: '/app/assignments',
      })
    })

    timetable.forEach((c) => {
      hits.push({
        id: `tt-${c.id}`,
        category: 'timetable',
        title: `${c.subject} · ${c.day}`,
        subtitle: `${c.startTime}–${c.endTime} · ${c.faculty} · ${c.room}`,
        href: '/app/timetable',
      })
    })

    attendance.forEach((s) => {
      const pct = calcPercent(s.attended, s.total)
      hits.push({
        id: `att-${s.subject}`,
        category: 'attendance',
        title: s.subject,
        subtitle: `${pct}% attendance · ${s.attended}/${s.total} classes`,
        href: '/app/attendance',
      })
    })

    exams.forEach((e) => {
      hits.push({
        id: `ex-${e.id}`,
        category: 'exams',
        title: `${e.subject} — ${e.title}`,
        subtitle: `${e.type} · ${formatDisplayDate(e.date)} · ${e.time} · ${e.venue}`,
        href: '/app/exams',
      })
    })

    progress.forEach((sp) => {
      hits.push({
        id: `pr-${sp.subject}`,
        category: 'progress',
        title: sp.subject,
        subtitle: `${subjectProgressPercent(sp)}% syllabus complete`,
        href: '/app/progress',
      })
    })

    return hits
  }, [
    myResources,
    libraryResources,
    assignments,
    timetable,
    attendance,
    exams,
    progress,
  ])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return allHits.filter((h) => {
      if (filter !== 'all' && h.category !== filter) return false
      return (
        h.title.toLowerCase().includes(q) ||
        h.subtitle.toLowerCase().includes(q) ||
        h.category.includes(q)
      )
    })
  }, [allHits, query, filter])

  const grouped = useMemo(() => {
    const map = new Map<Exclude<Category, 'all'>, SearchHit[]>()
    results.forEach((hit) => {
      const list = map.get(hit.category) || []
      list.push(hit)
      map.set(hit.category, list)
    })
    return map
  }, [results])

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Smart Search"
        subtitle="Database-based search across your CampusOS records — not AI."
      />

      <Card className="mb-5 overflow-hidden !p-0">
        <div className="bg-gradient-to-br from-navy-900 via-navy-800 to-indigo-900 px-5 py-6 text-white sm:px-7">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
            <Database className="h-3.5 w-3.5" />
            DATABASE-BASED SEARCH
          </div>
          <p className="max-w-xl text-sm text-slate-300">
            Query your timetable, assignments, resources, attendance, exams, and syllabus progress
            from structured campus data.
          </p>
          <div className="relative mt-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full rounded-2xl border-0 bg-white py-3.5 pl-12 pr-4 text-sm text-navy-900 shadow-card outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-400"
              placeholder="Search subjects, titles, rooms, exams..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-slate-100 px-4 py-3 dark:border-navy-700">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={cn(
                'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
                filter === f.id
                  ? 'bg-navy-800 text-white dark:bg-campus-blue'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-900 dark:text-slate-300',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </Card>

      {!query.trim() ? (
        <EmptyState
          title="Start typing to search"
          description="Results are matched against your CampusOS database — resources, classes, exams, and more."
          icon={<Search className="h-6 w-6" />}
        />
      ) : results.length === 0 ? (
        <EmptyState
          title="No results"
          description={`Nothing matched “${query.trim()}”. Try another keyword or clear filters.`}
          icon={<Search className="h-6 w-6" />}
        />
      ) : (
        <div className="space-y-6">
          <p className="text-sm text-slate-500">
            Found <span className="font-semibold text-navy-800 dark:text-white">{results.length}</span>{' '}
            result{results.length === 1 ? '' : 's'}
          </p>
          {[...grouped.entries()].map(([cat, hits]) => {
            const meta = categoryMeta[cat]
            const Icon = meta.icon
            return (
              <div key={cat}>
                <div className="mb-3 flex items-center gap-2">
                  <Icon className="h-4 w-4 text-campus-blue" />
                  <h2 className="section-title">{meta.label}</h2>
                  <span className="text-xs text-slate-400">{hits.length}</span>
                </div>
                <ul className="space-y-2">
                  {hits.map((hit) => (
                    <li key={hit.id}>
                      <Card className="!py-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-navy-900 dark:text-white">
                                {hit.title}
                              </p>
                              <span className={meta.color}>{meta.label}</span>
                            </div>
                            <p className="mt-1 text-sm text-slate-500">{hit.subtitle}</p>
                          </div>
                          <Link to={hit.href} className="btn-ghost shrink-0 text-campus-blue">
                            {meta.hrefLabel} →
                          </Link>
                        </div>
                      </Card>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
