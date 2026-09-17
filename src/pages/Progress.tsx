import { ChevronDown, Target } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Card, PageHeader, ProgressBar, StatCard } from '../components/ui/Card'
import { useAppData } from '../context/AppDataContext'
import { subjectProgressPercent } from '../data/mockData'
import { cn } from '../lib/utils'

export default function Progress() {
  const { progress, toggleTopic } = useAppData()
  const [expanded, setExpanded] = useState<string | null>(progress[0]?.subject ?? null)

  const overall = useMemo(() => {
    if (progress.length === 0) return 0
    const sum = progress.reduce((acc, s) => acc + subjectProgressPercent(s), 0)
    return Math.round(sum / progress.length)
  }, [progress])

  return (
    <div className="animate-slide-up space-y-6">
      <PageHeader
        title="Progress Tracker"
        subtitle="Mark syllabus topics as you complete them and watch your semester progress grow."
      />

      <StatCard
        label="Overall Syllabus Progress"
        value={`${overall}%`}
        hint="Average across all subjects"
        icon={<Target className="h-5 w-5" />}
        accent="indigo"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {progress.map((sp) => {
          const pct = subjectProgressPercent(sp)
          return (
            <Card key={sp.subject}>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-semibold text-navy-900 dark:text-white">{sp.subject}</h3>
                <span className="text-sm font-bold text-campus-blue">{pct}%</span>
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
              <p className="mt-2 text-xs text-slate-500">
                {sp.units.flatMap((u) => u.topics).filter((t) => t.completed).length} /{' '}
                {sp.units.flatMap((u) => u.topics).length} topics completed
              </p>
            </Card>
          )
        })}
      </div>

      <div className="space-y-3">
        <h2 className="section-title">Syllabus units</h2>
        {progress.map((sp) => {
          const isOpen = expanded === sp.subject
          const pct = subjectProgressPercent(sp)
          return (
            <Card key={sp.subject} className="!p-0 overflow-hidden">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                onClick={() => setExpanded(isOpen ? null : sp.subject)}
              >
                <div>
                  <p className="font-semibold text-navy-900 dark:text-white">{sp.subject}</p>
                  <p className="mt-0.5 text-sm text-slate-500">{pct}% complete</p>
                </div>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 text-slate-400 transition',
                    isOpen && 'rotate-180',
                  )}
                />
              </button>
              {isOpen && (
                <div className="space-y-4 border-t border-slate-100 px-5 py-4 dark:border-navy-700">
                  {sp.units.map((unit) => (
                    <div key={unit.id}>
                      <p className="mb-2 text-sm font-semibold text-navy-800 dark:text-slate-200">
                        {unit.title}
                      </p>
                      <ul className="space-y-2">
                        {unit.topics.map((topic) => (
                          <li key={topic.id}>
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-slate-50 dark:hover:bg-navy-900/50">
                              <input
                                type="checkbox"
                                checked={topic.completed}
                                onChange={() =>
                                  toggleTopic(sp.subject, unit.id, topic.id)
                                }
                                className="h-4 w-4 rounded border-slate-300 text-campus-blue focus:ring-campus-blue"
                              />
                              <span
                                className={cn(
                                  'text-sm',
                                  topic.completed
                                    ? 'text-slate-400 line-through'
                                    : 'text-navy-800 dark:text-slate-200',
                                )}
                              >
                                {topic.title}
                              </span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
