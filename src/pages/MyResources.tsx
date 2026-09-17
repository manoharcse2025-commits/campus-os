import {
  Download,
  Eye,
  FileText,
  Pencil,
  Search,
  Trash2,
  Upload,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Card, Modal, PageHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Toast } from '../components/ui/Toast'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import { SUBJECT_OPTIONS } from '../data/mockData'
import { downloadTextFile, formatDisplayDate, formatFileSize } from '../lib/utils'
import type { ResourceItem, ResourceType } from '../types'

const RESOURCE_TYPES: ResourceType[] = ['Notes', 'PYQ', 'Study Material', 'Assignment Help']

type FormState = {
  title: string
  subject: string
  type: ResourceType
  size: string
}

const emptyForm: FormState = {
  title: '',
  subject: SUBJECT_OPTIONS[0],
  type: 'Notes',
  size: '1.2 MB',
}

export default function MyResources() {
  const { myResources, addMyResource, updateMyResource, deleteMyResource } = useAppData()
  const { profile } = useAuth()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<ResourceItem | null>(null)
  const [viewing, setViewing] = useState<ResourceItem | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [toast, setToast] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return myResources
    return myResources.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q),
    )
  }, [myResources, query])

  const openUpload = () => {
    setEditing(null)
    setForm(emptyForm)
    setOpen(true)
  }

  const openEdit = (r: ResourceItem) => {
    setEditing(r)
    setForm({
      title: r.title,
      subject: r.subject,
      type: r.type,
      size: r.size,
    })
    setOpen(true)
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (editing) {
      updateMyResource(editing.id, form)
      setToast('Resource updated.')
    } else {
      addMyResource({
        id: `mr-${Date.now()}`,
        ...form,
        year: profile?.year || '2nd Year',
        semester: profile?.semester || '3rd Semester',
        branch: 'CSE',
        uploadedAt: new Date().toISOString().slice(0, 10),
        owner: 'me',
      })
      setToast('Resource uploaded to My Resources.')
    }
    setOpen(false)
  }

  return (
    <div className="animate-slide-up">
      <PageHeader
        title="My Resources"
        subtitle="Your personal notes, PYQs, and study files in one place."
        actions={
          <button type="button" className="btn-primary" onClick={openUpload}>
            <Upload className="h-4 w-4" />
            Upload
          </button>
        }
      />

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          className="input-field !pl-10"
          placeholder="Search by title, subject, or type..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={query ? 'No matching resources' : 'No resources yet'}
          description={
            query
              ? 'Try a different search term.'
              : 'Upload lecture notes or PYQs to build your personal study shelf.'
          }
          icon={<FileText className="h-6 w-6" />}
          action={
            !query ? (
              <button type="button" className="btn-primary" onClick={openUpload}>
                <Upload className="h-4 w-4" />
                Upload Resource
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((r) => (
            <Card key={r.id} className="flex flex-col">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-campus-blue dark:bg-navy-700">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-navy-900 dark:text-white">
                    {r.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {r.subject} · {r.type} · {r.size}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Uploaded {formatDisplayDate(r.uploadedAt)}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1 border-t border-slate-100 pt-3 dark:border-navy-700">
                <button type="button" className="btn-ghost" onClick={() => setViewing(r)}>
                  <Eye className="h-4 w-4" />
                  View
                </button>
                <button type="button" className="btn-ghost" onClick={() => openEdit(r)}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    downloadTextFile(
                      r.title,
                      `CampusOS Resource\n${r.title}\nSubject: ${r.subject}\nType: ${r.type}\n\nDemo download from My Resources.`,
                    )
                    setToast(`Downloaded “${r.title}”.`)
                  }}
                >
                  <Download className="h-4 w-4" />
                  Download
                </button>
                <button
                  type="button"
                  className="btn-ghost text-rose-600"
                  onClick={() => setDeleteId(r.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Resource' : 'Upload Resource'}
      >
        <form onSubmit={save} className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input
              className="input-field"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="My DBMS Notes.pdf"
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
              <label className="label">Type</label>
              <select
                className="input-field"
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, type: e.target.value as ResourceType }))
                }
              >
                {RESOURCE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">File size</label>
              <input
                className="input-field"
                value={form.size}
                onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
                placeholder="2.4 MB"
                required
              />
            </div>
          </div>
          {!editing && (
            <div>
              <label className="label">Choose file</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt,.png,.jpg"
                className="input-field file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-campus-blue"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setForm((f) => ({
                    ...f,
                    title: f.title || file.name,
                    size: formatFileSize(file.size),
                  }))
                }}
              />
              <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-navy-900">
                Demo mode: the file name and size are saved locally. Cloud storage comes with the
                backend.
              </p>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editing ? 'Save Changes' : 'Upload'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Resource Details">
        {viewing && (
          <div className="space-y-3 text-sm">
            <p>
              <span className="font-medium text-slate-500">Title:</span>{' '}
              <span className="text-navy-900 dark:text-white">{viewing.title}</span>
            </p>
            <p>
              <span className="font-medium text-slate-500">Subject:</span> {viewing.subject}
            </p>
            <p>
              <span className="font-medium text-slate-500">Type:</span> {viewing.type}
            </p>
            <p>
              <span className="font-medium text-slate-500">Size:</span> {viewing.size}
            </p>
            <p>
              <span className="font-medium text-slate-500">Uploaded:</span>{' '}
              {formatDisplayDate(viewing.uploadedAt)}
            </p>
            <button type="button" className="btn-primary mt-2 w-full" onClick={() => setViewing(null)}>
              Close
            </button>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Resource">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Remove this file from My Resources?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => setDeleteId(null)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary !bg-rose-600"
            onClick={() => {
              if (deleteId) deleteMyResource(deleteId)
              setDeleteId(null)
              setToast('Resource deleted.')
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
