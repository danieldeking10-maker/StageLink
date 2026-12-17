import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn, formatMonthYear, toISODate } from '@/lib/utils'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function buildMatrix(monthDate) {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const first = new Date(year, month, 1)
  const startOffset = first.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < startOffset; i += 1) cells.push(null)
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

/**
 * Availability calendar. `blocked` dates render as unavailable, `booked` dates
 * as confirmed bookings; everything else is an open date.
 */
export function MiniCalendar({
  value,
  onChange,
  blocked = [],
  booked = [],
  initialMonth,
  legend = true,
  className,
  compact = false,
}) {
  const [month, setMonth] = useState(() => {
    const base = initialMonth ? new Date(initialMonth) : new Date(2026, 11, 1)
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })

  const cells = useMemo(() => buildMatrix(month), [month])
  const today = toISODate(new Date())

  function shift(delta) {
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1))
  }

  return (
    <div className={cn('select-none', className)}>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          className="grid size-7 place-items-center rounded-lg border border-cream-300 bg-white text-ink-600 transition hover:border-plum-200 hover:text-plum-700"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-4" />
        </button>
        <p className="text-[13px] font-bold">{formatMonthYear(month)}</p>
        <button
          type="button"
          onClick={() => shift(1)}
          className="grid size-7 place-items-center rounded-lg border border-cream-300 bg-white text-ink-600 transition hover:border-plum-200 hover:text-plum-700"
          aria-label="Next month"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="pb-1 text-center text-[10px] font-bold uppercase tracking-wide text-ink-400">
            {compact ? d[0] : d}
          </div>
        ))}
        {cells.map((date, i) => {
          if (!date) return <div key={`empty-${i}`} />
          const iso = toISODate(date)
          const isBlocked = blocked.includes(iso)
          const isBooked = booked.includes(iso)
          const isSelected = value === iso
          const isPast = iso < today

          return (
            <button
              key={iso}
              type="button"
              disabled={isBlocked}
              onClick={() => onChange?.(iso)}
              className={cn(
                'grid h-9 place-items-center rounded-lg text-[12.5px] font-semibold transition',
                isBlocked && 'cursor-not-allowed bg-rose-50 text-rose-300 line-through',
                !isBlocked && isBooked && 'bg-plum-800 text-gold-100',
                !isBlocked && !isBooked && 'text-ink-700 hover:bg-cream-200',
                isPast && !isBlocked && !isBooked && 'text-ink-300',
                isSelected && 'ring-2 ring-gold-500 ring-offset-1 ring-offset-white',
              )}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>

      {legend && (
        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-cream-200 pt-3 text-[11px] text-ink-500">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-plum-800" /> Booked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-cream-200 ring-1 ring-cream-300" /> Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-rose-300" /> Unavailable
          </span>
        </div>
      )}
    </div>
  )
}

/** Compact month matrix used for provider availability editing. */
export function MonthGrid({ month, blocked = [], onToggle, className }) {
  const cells = useMemo(() => buildMatrix(month), [month])

  return (
    <div className={cn('grid grid-cols-7 gap-1', className)}>
      {WEEKDAYS.map((d) => (
        <div key={d} className="pb-1 text-center text-[10px] font-bold uppercase text-ink-400">
          {d[0]}
        </div>
      ))}
      {cells.map((date, i) => {
        if (!date) return <div key={`e-${i}`} />
        const iso = toISODate(date)
        const isBlocked = blocked.includes(iso)
        return (
          <button
            key={iso}
            type="button"
            onClick={() => onToggle?.(iso)}
            className={cn(
              'grid h-8 place-items-center rounded-lg text-[12px] font-semibold transition',
              isBlocked
                ? 'bg-rose-100 text-rose-600 hover:bg-rose-200'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
            )}
          >
            {date.getDate()}
          </button>
        )
      })}
    </div>
  )
}
