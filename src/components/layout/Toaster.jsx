import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'

const TONE_MAP = {
  plum: { icon: Info, ring: 'border-plum-200', chip: 'bg-plum-100 text-plum-700' },
  green: { icon: CheckCircle2, ring: 'border-emerald-200', chip: 'bg-emerald-100 text-emerald-700' },
  red: { icon: XCircle, ring: 'border-rose-200', chip: 'bg-rose-100 text-rose-700' },
  amber: { icon: AlertTriangle, ring: 'border-amber-200', chip: 'bg-amber-100 text-amber-700' },
}

export function Toaster() {
  const { toasts, dismissToast } = useApp()
  if (!toasts.length) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-4 sm:items-end">
      {toasts.map((t) => {
        const tone = TONE_MAP[t.tone] || TONE_MAP.plum
        const Icon = tone.icon
        return (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-white p-3.5 shadow-[var(--shadow-lift)] animate-rise',
              tone.ring,
            )}
          >
            <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', tone.chip)}>
              <Icon className="size-4" strokeWidth={2.3} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-ink-900">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-500">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="grid size-6 shrink-0 place-items-center rounded-md text-ink-400 transition hover:bg-cream-200"
              aria-label="Dismiss"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
