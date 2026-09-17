import {
  ArrowRightLeft,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Upload,
  User,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Card, Modal, PageHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Toast } from '../components/ui/Toast'
import { useAppData } from '../context/AppDataContext'
import { DAYS, SUBJECT_OPTIONS } from '../data/mockData'
import { cn, formatDisplayDate } from '../lib/utils'
import type { SpecialEventType, SpecialSchedule, TimetableClass } from '../types'

const SPECIAL_TYPES: SpecialEventType[] = [
  'Workshop',
  'Seminar',
  'Event',
  'Holiday',
  'Room Change',
  'Class Rescheduled',
  'Lecture Interchanged',
]

const APPLY_MODES = [
  { id: 'this-date' as const, label: 'Apply to This Date' },
  { id: 'future' as const, label: 'Apply to Future Dates' },
  { id: 'regular' as const, label: 'Update Regular Schedule' },
]

type ClassForm = {
  day: TimetableClass['day']
  subject: string
  startTime: string
  endTime: string
  faculty: string
  room: string
}

const emptyClass: ClassForm = {
  day: 'Monday',
  subject: SUBJECT_OPTIONS[0],
  startTime: '09:00',
  endTime: '10:00',
  faculty: '',
  room: '',
}

const emptySpecial = {
  date: '',
  originalSubject: '',
  title: '',
  type: 'Workshop' as SpecialEventType,
  time: '',
  location: '',
  applyMode: 'this-date' as 'this-date' | 'future' | 'regular',
}

function timeToMinutes(time: string) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + (m || 0)
}

export default function Timetable() {
  const {
    timetable,
    specialSchedules,
    addClass,
    updateClass,
    deleteClass,
    addSpecial,
    updateSpecial,
    deleteSpecial,
  } = useAppData()

  const [activeDay, setActiveDay] = useState<(typeof DAYS)[number]>('Monday')
  const [classOpen, setClassOpen] = useState(false)
  const [editing, setEditing] = useState<TimetableClass | null>(null)
  const [form, setForm] = useState<ClassForm>(emptyClass)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [moveId, setMoveId] = useState<string | null>(null)
  const [moveDay, setMoveDay] = useState<TimetableClass['day']>('Tuesday')
  const [specialOpen, setSpecialOpen] = useState(false)
  const [editingSpecial, setEditingSpecial] = useState<SpecialSchedule | null>(null)
  const [deleteSpecialId, setDeleteSpecialId] = useState<string | null>(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [specialForm, setSpecialForm] = useState(emptySpecial)

  const dayClasses = useMemo(
    () =>
      timetable
        .filter((c) => c.day === activeDay)
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
    [timetable, activeDay],
  )

  const openAdd = () => {
    setEditing(null)
    setForm({ ...emptyClass, day: activeDay })
    setClassOpen(true)
  }

  const openEdit = (cls: TimetableClass) => {
    setEditing(cls)
    setForm({
      day: cls.day,
      subject: cls.subject,
      startTime: cls.startTime,
      endTime: cls.endTime,
      faculty: cls.faculty,
      room: cls.room,
    })
    setClassOpen(true)
  }

  const saveClass = (e: FormEvent) => {
    e.preventDefault()
    if (editing) {
      updateClass(editing.id, form)
    } else {
      addClass({ id: `tt-${Date.now()}`, ...form })
    }
    setClassOpen(false)
    setToast(editing ? 'Class updated successfully.' : 'Class added to your timetable.')
  }

  const confirmDelete = () => {
    if (deleteId) {
      deleteClass(deleteId)
      setDeleteId(null)
      setToast('Class removed from timetable.')
    }
  }

  const confirmMove = () => {
    if (moveId) {
      updateClass(moveId, { day: moveDay })
      setActiveDay(moveDay as (typeof DAYS)[number])
      setMoveId(null)
      setToast(`Class moved to ${moveDay}.`)
    }
  }

  const openAddSpecial = () => {
    setEditingSpecial(null)
    setSpecialForm(emptySpecial)
    setSpecialOpen(true)
  }

  const openEditSpecial = (sp: SpecialSchedule) => {
    setEditingSpecial(sp)
    setSpecialForm({
      date: sp.date,
      originalSubject: sp.originalSubject || '',
      title: sp.title,
      type: sp.type,
      time: sp.time,
      location: sp.location,
      applyMode: sp.applyMode,
    })
    setSpecialOpen(true)
  }

  const saveSpecial = (e: FormEvent) => {
    e.preventDefault()
    const payload = {
      ...specialForm,
      originalSubject: specialForm.originalSubject || undefined,
    }
    if (editingSpecial) {
      updateSpecial(editingSpecial.id, payload)
      setToast('Special schedule updated.')
    } else {
      addSpecial({ id: `sp-${Date.now()}`, ...payload })
      setToast('Special schedule saved.')
    }
    if (specialForm.applyMode === 'regular' && specialForm.originalSubject) {
      const match = timetable.find((c) => c.subject === specialForm.originalSubject)
      if (match) {
        updateClass(match.id, {
          subject: specialForm.title,
          room: specialForm.location || match.room,
        })
      }
    }
    setSpecialOpen(false)
    setSpecialForm(emptySpecial)
    setEditingSpecial(null)
  }

  const importSampleWeek = () => {
    const samples: TimetableClass[] = [
      {
        id: `tt-imp-${Date.now()}-1`,
        day: 'Monday',
        subject: 'Operating Systems',
        startTime: '15:15',
        endTime: '16:15',
        faculty: 'Dr. Nair',
        room: 'D-102',
      },
      {
        id: `tt-imp-${Date.now()}-2`,
        day: 'Wednesday',
        subject: 'Computer Networks',
        startTime: '14:00',
        endTime: '15:00',
        faculty: 'Prof. Desai',
        room: 'C-210',
      },
    ]
    samples.forEach(addClass)
    setUploadOpen(false)
    setToast('Sample timetable slots imported. Edit or delete any class anytime.')
  }

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="My Timetable"
        subtitle="Plan your week, manage classes, and track special schedules."
        actions={
          <>
            <button type="button" className="btn-secondary" onClick={() => setUploadOpen(true)}>
              <Upload className="h-4 w-4" />
              Upload Timetable
            </button>
            <button type="button" className="btn-primary" onClick={openAdd}>
              <Plus className="h-4 w-4" />
              Add Class
            </button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {DAYS.map((day) => {
          const count = timetable.filter((c) => c.day === day).length
          return (
            <button
              key={day}
              type="button"
              onClick={() => setActiveDay(day)}
              className={cn(
                'rounded-xl px-3.5 py-2 text-sm font-semibold transition',
                activeDay === day
                  ? 'bg-navy-800 text-white dark:bg-campus-blue'
                  : 'bg-white text-slate-600 shadow-sm hover:bg-slate-50 dark:bg-navy-800 dark:text-slate-300',
              )}
            >
              {day.slice(0, 3)}
              <span className="ml-2 text-xs opacity-70">{count}</span>
            </button>
          )
        })}
      </div>

      <Card className="mb-6">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-campus-blue" />
          <h2 className="section-title">{activeDay}</h2>
        </div>

        {dayClasses.length === 0 ? (
          <EmptyState
            title="No classes scheduled"
            description={`Add a class for ${activeDay} or import sample timetable slots.`}
            action={
              <button type="button" className="btn-primary" onClick={openAdd}>
                <Plus className="h-4 w-4" />
                Add Class
              </button>
            }
            className="!py-10"
          />
        ) : (
          <ul className="space-y-3">
            {dayClasses.map((cls) => (
              <li
                key={cls.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-navy-700 dark:bg-navy-900/40"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900 dark:text-white">{cls.subject}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {cls.startTime} – {cls.endTime}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      {cls.faculty}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {cls.room}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  <button type="button" className="btn-ghost" onClick={() => openEdit(cls)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      setMoveId(cls.id)
                      setMoveDay(
                        DAYS[(DAYS.indexOf(cls.day as (typeof DAYS)[number]) + 1) % DAYS.length],
                      )
                    }}
                  >
                    <ArrowRightLeft className="h-4 w-4" />
                    Move
                  </button>
                  <button
                    type="button"
                    className="btn-ghost text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                    onClick={() => setDeleteId(cls.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="section-title">Special Schedule</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Workshops, holidays, room changes, and one-off adjustments.
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={openAddSpecial}>
            <Plus className="h-4 w-4" />
            Add Special
          </button>
        </div>

        {specialSchedules.length === 0 ? (
          <EmptyState
            title="No special schedules"
            description="Add workshops, seminars, or temporary room changes here."
            className="!py-10"
          />
        ) : (
          <ul className="space-y-3">
            {specialSchedules.map((sp) => (
              <li
                key={sp.id}
                className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 to-blue-50/50 p-4 dark:border-indigo-900/40 dark:from-indigo-950/30 dark:to-blue-950/20"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge-violet">{sp.type}</span>
                      <span className="badge-blue">
                        {APPLY_MODES.find((m) => m.id === sp.applyMode)?.label}
                      </span>
                    </div>
                    <p className="mt-2 font-semibold text-navy-900 dark:text-white">{sp.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatDisplayDate(sp.date)} · {sp.time} · {sp.location}
                      {sp.originalSubject ? ` · Replaces ${sp.originalSubject}` : ''}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" className="btn-ghost" onClick={() => openEditSpecial(sp)}>
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-ghost text-rose-600"
                      onClick={() => setDeleteSpecialId(sp.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={classOpen}
        onClose={() => setClassOpen(false)}
        title={editing ? 'Edit Class' : 'Add Class'}
      >
        <form onSubmit={saveClass} className="space-y-3">
          <div>
            <label className="label">Day</label>
            <select
              className="input-field"
              value={form.day}
              onChange={(e) =>
                setForm((f) => ({ ...f, day: e.target.value as TimetableClass['day'] }))
              }
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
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
              <label className="label">Start time</label>
              <input
                type="time"
                className="input-field"
                value={form.startTime}
                onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label">End time</label>
              <input
                type="time"
                className="input-field"
                value={form.endTime}
                onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                required
              />
            </div>
          </div>
          <div>
            <label className="label">Faculty</label>
            <input
              className="input-field"
              value={form.faculty}
              onChange={(e) => setForm((f) => ({ ...f, faculty: e.target.value }))}
              placeholder="Prof. Sharma"
              required
            />
          </div>
          <div>
            <label className="label">Room</label>
            <input
              className="input-field"
              value={form.room}
              onChange={(e) => setForm((f) => ({ ...f, room: e.target.value }))}
              placeholder="B-204"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setClassOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editing ? 'Save Changes' : 'Add Class'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Class">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Remove this class from your weekly timetable? This cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => setDeleteId(null)}>
            Cancel
          </button>
          <button type="button" className="btn-primary !bg-rose-600" onClick={confirmDelete}>
            Delete
          </button>
        </div>
      </Modal>

      <Modal open={!!moveId} onClose={() => setMoveId(null)} title="Move Class">
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
          Choose a new day for this class.
        </p>
        <select
          className="input-field"
          value={moveDay}
          onChange={(e) => setMoveDay(e.target.value as TimetableClass['day'])}
        >
          {DAYS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => setMoveId(null)}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={confirmMove}>
            Move Class
          </button>
        </div>
      </Modal>

      <Modal
        open={specialOpen}
        onClose={() => setSpecialOpen(false)}
        title={editingSpecial ? 'Edit Special Schedule' : 'Add Special Schedule'}
      >
        <form onSubmit={saveSpecial} className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input
              className="input-field"
              value={specialForm.title}
              onChange={(e) => setSpecialForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="AI Workshop"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Type</label>
              <select
                className="input-field"
                value={specialForm.type}
                onChange={(e) =>
                  setSpecialForm((f) => ({
                    ...f,
                    type: e.target.value as SpecialEventType,
                  }))
                }
              >
                {SPECIAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Date</label>
              <input
                type="date"
                className="input-field"
                value={specialForm.date}
                onChange={(e) => setSpecialForm((f) => ({ ...f, date: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Time</label>
              <input
                className="input-field"
                value={specialForm.time}
                onChange={(e) => setSpecialForm((f) => ({ ...f, time: e.target.value }))}
                placeholder="10:00 – 12:00"
                required
              />
            </div>
            <div>
              <label className="label">Location</label>
              <input
                className="input-field"
                value={specialForm.location}
                onChange={(e) => setSpecialForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="Hall A"
                required
              />
            </div>
          </div>
          <div>
            <label className="label">Original subject (optional)</label>
            <select
              className="input-field"
              value={specialForm.originalSubject}
              onChange={(e) =>
                setSpecialForm((f) => ({ ...f, originalSubject: e.target.value }))
              }
            >
              <option value="">None</option>
              {SUBJECT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Apply mode</label>
            <select
              className="input-field"
              value={specialForm.applyMode}
              onChange={(e) =>
                setSpecialForm((f) => ({
                  ...f,
                  applyMode: e.target.value as typeof specialForm.applyMode,
                }))
              }
            >
              {APPLY_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setSpecialOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingSpecial ? 'Save Changes' : 'Save Special'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleteSpecialId}
        onClose={() => setDeleteSpecialId(null)}
        title="Delete Special Schedule"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Remove this special schedule entry?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setDeleteSpecialId(null)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary !bg-rose-600"
            onClick={() => {
              if (deleteSpecialId) deleteSpecial(deleteSpecialId)
              setDeleteSpecialId(null)
              setToast('Special schedule removed.')
            }}
          >
            Delete
          </button>
        </div>
      </Modal>

      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload Timetable">
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          OCR timetable recognition is planned for a later release. For today&apos;s prototype, you
          can import sample weekly slots and then edit them to match your real college schedule.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={() => setUploadOpen(false)}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={importSampleWeek}>
            Import Sample Slots
          </button>
        </div>
      </Modal>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  )
}
