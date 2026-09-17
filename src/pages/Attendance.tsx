import { AlertTriangle, CheckCircle2, Percent, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, PageHeader, ProgressBar, StatCard } from '../components/ui/Card'
import { useAppData } from '../context/AppDataContext'
import {
  attendanceStatus,
  calcPercent,
  classesNeeded,
} from '../data/mockData'
import { cn } from '../lib/utils'

const statusMeta = {
  good: {
    label: 'Good',
    className: 'badge-green',
    bar: 'bg-emerald-500',
    icon: CheckCircle2,
  },
  warning: {
    label: 'On edge',
    className: 'badge-amber',
    bar: 'bg-amber-500',
    icon: AlertTriangle,
  },
  critical: {
    label: 'Critical',
    className: 'badge-red',
    bar: 'bg-rose-500',
    icon: AlertTriangle,
  },
}

export default function Attendance() {
  const { attendance } = useAppData()

  const overall = useMemo(() => {
    if (attendance.length === 0) return 0
    const sum = attendance.reduce((acc, s) => acc + calcPercent(s.attended, s.total), 0)
    return Math.round(sum / attendance.length)
  }, [attendance])

  const trendData = useMemo(
    () =>
      attendance.map((s) => ({
        name: s.subject
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 4),
        full: s.subject,
        percent: calcPercent(s.attended, s.total),
        target: s.target,
      })),
    [attendance],
  )

  const criticalCount = attendance.filter((s) => {
    const pct = calcPercent(s.attended, s.total)
    return attendanceStatus(pct, s.target) === 'critical'
  }).length

  return (
    <div className="animate-slide-up space-y-6">
      <PageHeader
        title="Attendance"
        subtitle="Monitor subject-wise attendance and stay above your college target."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Overall Attendance"
          value={`${overall}%`}
          hint="Average across enrolled subjects"
          icon={<Percent className="h-5 w-5" />}
          accent={overall >= 75 ? 'emerald' : 'rose'}
        />
        <StatCard
          label="Subjects Tracked"
          value={String(attendance.length)}
          hint="Current semester"
          icon={<TrendingUp className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          label="At Risk"
          value={String(criticalCount)}
          hint="Below target percentage"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent={criticalCount > 0 ? 'amber' : 'indigo'}
        />
      </div>

      <Card>
        <div className="mb-4">
          <h2 className="section-title">Attendance trend</h2>
          <p className="mt-0.5 text-sm text-slate-500">Subject-wise percentage vs target</p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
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
                formatter={(value, name) => [
                  `${value ?? 0}%`,
                  name === 'percent' ? 'Attendance' : 'Target',
                ]}
                labelFormatter={(_, payload) => String(payload?.[0]?.payload?.full ?? '')}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey="percent"
                stroke="#2563eb"
                strokeWidth={3}
                dot={{ r: 4, fill: '#2563eb' }}
              />
              <Line
                type="monotone"
                dataKey="target"
                stroke="#94a3b8"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {attendance.map((s) => {
          const pct = calcPercent(s.attended, s.total)
          const status = attendanceStatus(pct, s.target)
          const need = classesNeeded(s.attended, s.total, s.target)
          const meta = statusMeta[status]
          const Icon = meta.icon
          return (
            <Card key={s.subject}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-navy-900 dark:text-white">{s.subject}</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {s.attended} / {s.total} classes · Target {s.target}%
                  </p>
                </div>
                <span className={meta.className}>
                  <Icon className="mr-1 inline h-3 w-3" />
                  {meta.label}
                </span>
              </div>
              <div className="mt-4">
                <div className="mb-2 flex items-end justify-between">
                  <span className="font-display text-2xl font-bold text-navy-900 dark:text-white">
                    {pct}%
                  </span>
                </div>
                <ProgressBar value={pct} color={meta.bar} />
              </div>
              <p
                className={cn(
                  'mt-4 rounded-xl px-3 py-2 text-sm',
                  need > 0
                    ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
                )}
              >
                {need > 0
                  ? `Attend the next ${need} class${need === 1 ? '' : 'es'} to reach ${s.target}%.`
                  : `You are safely above the ${s.target}% requirement.`}
              </p>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
