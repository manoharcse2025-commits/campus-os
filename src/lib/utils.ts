import clsx from 'clsx'

export function cn(...inputs: Array<string | false | null | undefined>) {
  return clsx(inputs)
}

export function greetingForNow(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export function firstName(fullName?: string | null) {
  if (!fullName) return 'Student'
  return fullName.trim().split(/\s+/)[0]
}

export function daysUntil(dateStr: string, from = new Date()) {
  const target = new Date(dateStr + 'T00:00:00')
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  const diff = Math.ceil((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return diff
}

export function formatDisplayDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function todayWeekday() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long' }) as
    | 'Monday'
    | 'Tuesday'
    | 'Wednesday'
    | 'Thursday'
    | 'Friday'
    | 'Saturday'
    | 'Sunday'
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.pdf') || filename.endsWith('.txt')
    ? filename.replace(/\.pdf$/i, '.txt')
    : `${filename}.txt`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
