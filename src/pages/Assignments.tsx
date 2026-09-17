import { CheckCircle2, ClipboardList, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Card, Modal, PageHeader, Tabs } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Toast } from '../components/ui/Toast'
import { useAppData } from '../context/AppDataContext'
import { SUBJECT_OPTIONS } from '../data/mockData'
import { cn, daysUntil, formatDisplayDate } from '../lib/utils'
import type { Assignment, Priority } from '../types'

type TabId = 'all' | 'pending' | 'due-soon' | 'completed'

type FormState = {
  title: string
  subject: string
  dueDate: string
  priority: Priority
  description: string
}

const emptyForm: FormState = {
  title: '',
  subject: SUBJECT_OPTIONS[0],
  dueDate: '',
  priority: 'medium',
  description: '',
}

const priorityClass: Record<Priority, string> = {
  high: 'badge-red',
  medium: 'badge-amber',
  low: 'badge-green',
}

export default function Assignments() {
  const {
    assignments,
    addAssignment,
    updateAssignment,
    deleteAssignment,
    markAssignmentComplete,
  } = useAppData()

  const [tab, setTab] = useState<TabId>('all')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Assignment | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const list = [...assignments].sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    switch (tab) {
      case 'pending':
        return list.filter((a) => a.status === 'pending')
      case 'due-soon':
        return list.filter(
          (a) => a.status === 'pending' && daysUntil(a.dueDate) >= 0 && daysUntil(a.dueDate) <= 5,
        )
      case 'completed':
        return list.filter((a) => a.status === 'completed')
      default:
        return list
    }
  }, [assignments, tab])

  const counts = useMemo(
    () => ({
      all: assignments.length,
      pending: assignments.filter((a) => a.status === 'pending').length,
      'due-soon': assignments.filter(
        (a) => a.status === 'pending' && daysUntil(a.dueDate) >= 0 && daysUntil(a.dueDate) <= 5,
      ).length,
      completed: assignments.filter((a) => a.status === 'completed').length,
    }),
    [assignments],
  )

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setOpen(true)
  }

  const openEdit = (a: Assignment) => {
    setEditing(a)
    setForm({
      title: a.title,
      subject: a.subject,
      dueDate: a.dueDate,
      priority: a.priority,
      description: a.description,
    })
    setOpen(true)
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (editing) {
      updateAssignment(editing.id, form)
      setToast('Assignment updated.')
    } else {
      addAssignment({
        id: `a-${Date.now()}`,
        ...form,
        status: 'pending',
      })
      setToast('Assignment added.')
    }
    setOpen(false)
  }

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="Assignments"
        subtitle="Track deadlines, priorities, and submission status."
        actions={
          <button type="button" className="btn-primary" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add Assignment
          </button>
        }
      />

      <Tabs
        tabs={[
          { id: 'all', label: 'All', count: counts.all },
          { id: 'pending', label: 'Pending', count: counts.pending },
          { id: 'due-soon', label: 'Due Soon', count: counts['due-soon'] },
          { id: 'completed', label: 'Completed', count: counts.completed },
        ]}
        active={tab}
        onChange={(id) => setTab(id as TabId)}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title={
            tab === 'completed'
              ? 'No completed assignments'
              : tab === 'due-soon'
                ? 'Nothing due soon'
                : tab === 'pending'
                  ? 'No pending work'
                  : 'No assignments yet'
          }
          description={
            tab === 'all'
              ? 'Add your first assignment to stay organised this semester.'
              : 'Switch tabs or add a new assignment to get started.'
          }
          icon={<ClipboardList className="h-6 w-6" />}
          action={
            tab !== 'completed' ? (
              <button type="button" className="btn-primary" onClick={openAdd}>
                <Plus className="h-4 w-4" />
                Add Assignment
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((a) => {
            const due = daysUntil(a.dueDate)
            return (
              <Card key={a.id} className="flex flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={priorityClass[a.priority]}>{a.priority} priority</span>
                  <span
                    className={cn(
                      a.status === 'completed' ? 'badge-green' : 'badge-blue',
                    )}
                  >
                    {a.status}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-navy-900 dark:text-white">
                  {a.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">{a.subject}</p>
                <p className="mt-3 line-clamp-2 flex-1 text-sm text-slate-600 dark:text-slate-300">
                  {a.description}
                </p>
                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Due {formatDisplayDate(a.dueDate)}
                  {a.status === 'pending' && (
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      {due < 0
                        ? `${Math.abs(due)} days overdue`
                        : due === 0
                          ? 'Due today'
                          : `${due} days left`}
                    </span>
                  )}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-navy-700">
                  {a.status === 'pending' && (
                    <button
                      type="button"
                      className="btn-ghost text-emerald-600"
                      onClick={() => {
                        markAssignmentComplete(a.id)
                        setToast('Marked as completed.')
                      }}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Complete
                    </button>
                  )}
                  <button type="button" className="btn-ghost" onClick={() => openEdit(a)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-ghost text-rose-600"
                    onClick={() => setDeleteId(a.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Assignment' : 'Add Assignment'}
      >
        <form onSubmit={save} className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input
              className="input-field"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label">Subject</label>
            <select
              className="input-field"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            >
              {SUBJECT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Due date</label>
              <input
                type="date"
                className="input-field"
                value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label">Priority</label>
              <select
                className="input-field"
                value={form.priority}
                onChange={(e) =>
                  setForm((f) => ({ ...f, priority: e.target.value as Priority }))
                }
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="input-field min-h-[90px] resize-y"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editing ? 'Save Changes' : 'Add Assignment'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Assignment">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Permanently remove this assignment from your list?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => setDeleteId(null)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary !bg-rose-600"
            onClick={() => {
              if (deleteId) deleteAssignment(deleteId)
              setDeleteId(null)
              setToast('Assignment deleted.')
            }}
          >
            Delete
          </button>
        </div>
      </Modal>

      {toast && <Toast message={toast} onClose={() => setToast(null)} variant="success" />}
    </div>
  )
}
