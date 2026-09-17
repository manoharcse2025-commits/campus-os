import { CheckCircle2, Info, X } from 'lucide-react'
import { useEffect } from 'react'
import { cn } from '../../lib/utils'

export function Toast({
  message,
  onClose,
  variant = 'info',
}: {
  message: string
  onClose: () => void
  variant?: 'info' | 'success'
}) {
  useEffect(() => {
    const t = window.setTimeout(onClose, 3200)
    return () => window.clearTimeout(t)
  }, [onClose])

  return (
    <div className="fixed bottom-6 left-1/2 z-[60] w-[min(92vw,420px)] -translate-x-1/2 animate-slide-up">
      <div
        className={cn(
          'flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-card',
          variant === 'success'
            ? 'border-emerald-200 bg-white text-emerald-800 dark:border-emerald-800 dark:bg-navy-800 dark:text-emerald-300'
            : 'border-blue-200 bg-white text-navy-800 dark:border-blue-800 dark:bg-navy-800 dark:text-slate-100',
        )}
      >
        {variant === 'success' ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
        ) : (
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-campus-blue" />
        )}
        <p className="flex-1 text-sm font-medium">{message}</p>
        <button type="button" onClick={onClose} className="btn-ghost !p-1">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
