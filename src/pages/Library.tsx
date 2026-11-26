import { Download, Eye, FileText, Search, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Card, Modal, PageHeader, Tabs } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Toast } from '../components/ui/Toast'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import { SUBJECT_OPTIONS } from '../data/mockData'
import { downloadTextFile, formatDisplayDate } from '../lib/utils'
import type { ResourceItem, ResourceType } from '../types'

const YEAR_TABS = [
  { id: '1st Year', label: '1st Year' },
  { id: '2nd Year', label: '2nd Year' },
  { id: '3rd Year', label: '3rd Year' },
  { id: '4th Year', label: '4th Year' },
]

const SEMESTERS = [
  'All',
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester',
]

const BRANCHES = ['All', 'CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE']
const TYPES: Array<'All' | ResourceType> = [
  'All',
  'Notes',
  'PYQ',
  'Study Material',
  'Assignment Help',
]

export default function Library() {
  const { libraryResources } = useAppData()
  const { profile } = useAuth()
  const [year, setYear] = useState(profile?.year || '2nd Year')
  const [semester, setSemester] = useState('All')
  const [branch, setBranch] = useState('All')
  const [subject, setSubject] = useState('All')
  const [type, setType] = useState<'All' | ResourceType>('All')
  const [query, setQuery] = useState('')
  const [viewing, setViewing] = useState<ResourceItem | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const recommended = useMemo(() => {
    const subjectNames = (profile?.subjects || []).map((s) => s.subjectName)
    return libraryResources
      .filter(
        (r) =>
          subjectNames.includes(r.subject) &&
          (!profile?.year || r.year === profile.year),
      )
      .slice(0, 4)
  }, [libraryResources, profile])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return libraryResources.filter((r) => {
      if (r.year !== year) return false
      if (semester !== 'All' && r.semester !== semester) return false
      if (branch !== 'All' && r.branch !== branch) return false
      if (subject !== 'All' && r.subject !== subject) return false
      if (type !== 'All' && r.type !== type) return false
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.subject.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [libraryResources, year, semester, branch, subject, type, query])

  return (
    <div className="animate-slide-up space-y-6">
      <PageHeader
        title="Common Library"
        subtitle="Curated notes and previous year questions shared across campus."
      />

      {recommended.length > 0 && (
        <Card className="border-indigo-100 bg-gradient-to-br from-indigo-50/60 to-blue-50/40 dark:border-indigo-900/40 dark:from-indigo-950/30 dark:to-blue-950/20">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-campus-indigo" />
            <div>
              <h2 className="section-title">Recommended for You</h2>
              <p className="text-sm text-slate-500">
                Matched to your enrolled subjects
                {profile?.year ? ` · ${profile.year}` : ''}
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {recommended.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-white/80 bg-white/80 p-3 dark:border-navy-700 dark:bg-navy-900/50"
              >
                <p className="font-semibold text-navy-900 dark:text-white">{r.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {r.subject} · {r.type} · {r.size}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Tabs
        tabs={YEAR_TABS}
        active={year}
        onChange={setYear}
      />

      <Card className="!p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="input-field !pl-9"
              placeholder="Search..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="input-field"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          >
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Semesters' : s}
              </option>
            ))}
          </select>
          <select
            className="input-field"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
          >
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b === 'All' ? 'All Branches' : b}
              </option>
            ))}
          </select>
          <select
            className="input-field"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="All">All Subjects</option>
            {SUBJECT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="Physics">Physics</option>
            <option value="Compiler Design">Compiler Design</option>
          </select>
          <select
            className="input-field"
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Types' : t}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title="No library resources found"
          description="Adjust year, filters, or search to discover study material."
          icon={<FileText className="h-6 w-6" />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((r) => (
            <Card key={r.id} className="flex flex-col">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-campus-indigo dark:bg-navy-700">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy-900 dark:text-white">{r.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {r.subject} · {r.type} · {r.size}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {r.year} · {r.semester} · {r.branch}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1 border-t border-slate-100 pt-3 dark:border-navy-700">
                <button type="button" className="btn-ghost" onClick={() => setViewing(r)}>
                  <Eye className="h-4 w-4" />
                  View
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    downloadTextFile(
                      r.title,
                      `CampusOS Common Library\n${r.title}\nSubject: ${r.subject}\nType: ${r.type}\n${r.year} · ${r.semester}\n\nDemo download from Common Library.`,
                    )
                    setToast(`Downloaded “${r.title}”.`)
                  }}
                >
                  <Download className="h-4 w-4" />
                  Download
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Library Resource">
        {viewing && (
          <div className="space-y-3 text-sm">
            <p className="font-semibold text-navy-900 dark:text-white">{viewing.title}</p>
            <p className="text-slate-500">
              {viewing.subject} · {viewing.type} · {viewing.size}
            </p>
            <p className="text-slate-500">
              {viewing.year} · {viewing.semester} · {viewing.branch}
            </p>
            <p className="text-slate-500">
              Added {formatDisplayDate(viewing.uploadedAt)}
            </p>
            <button type="button" className="btn-primary mt-2 w-full" onClick={() => setViewing(null)}>
              Close
            </button>
          </div>
        )}
      </Modal>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  )
}
