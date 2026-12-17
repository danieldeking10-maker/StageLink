import { useId, useState } from 'react'
import { cn, compactNumber } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/* Area / line trend chart                                                    */
/* -------------------------------------------------------------------------- */

export function AreaChart({ data, height = 200, formatValue = compactNumber, tone = 'plum', className }) {
  const gradientId = useId()
  const [active, setActive] = useState(null)

  if (!data?.length) return null

  const width = 640
  const padY = 24
  const values = data.map((d) => d.value)
  const max = Math.max(...values) * 1.12
  const min = Math.min(...values) * 0.82
  const stepX = width / Math.max(1, data.length - 1)

  const points = data.map((d, i) => {
    const x = i * stepX
    const y = height - padY - ((d.value - min) / Math.max(1, max - min)) * (height - padY * 2)
    return { x, y, ...d }
  })

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const area = `${line} L${width},${height} L0,${height} Z`

  const stroke = tone === 'gold' ? '#c9a34e' : '#63357a'

  return (
    <div className={cn('relative w-full', className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ height }}
        preserveAspectRatio="none"
        onMouseLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1="0"
            x2={width}
            y1={height * f}
            y2={height * f}
            stroke="#e9e2d3"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        ))}

        <path d={area} fill={`url(#${gradientId})`} />
        <path d={line} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p, i) => (
          <g key={p.label}>
            <circle
              cx={p.x}
              cy={p.y}
              r={active === i ? 5.5 : 3.5}
              fill="#fff"
              stroke={stroke}
              strokeWidth="2.5"
            />
            <rect
              x={p.x - stepX / 2}
              y="0"
              width={stepX}
              height={height}
              fill="transparent"
              onMouseEnter={() => setActive(i)}
            />
          </g>
        ))}
      </svg>

      <div className="mt-2 flex justify-between px-1">
        {data.map((d, i) => (
          <span
            key={d.label}
            className={cn(
              'text-[11px] font-semibold transition',
              active === i ? 'text-plum-800' : 'text-ink-400',
            )}
          >
            {d.label}
          </span>
        ))}
      </div>

      {active != null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-xl border border-cream-300 bg-white px-3 py-2 text-center shadow-[var(--shadow-lift)]"
          style={{ left: `${(points[active].x / width) * 100}%`, top: 0 }}
        >
          <p className="text-[11px] text-ink-500">{points[active].label}</p>
          <p className="text-[13px] font-extrabold text-ink-900">{formatValue(points[active].value)}</p>
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Vertical bar chart                                                         */
/* -------------------------------------------------------------------------- */

export function BarChart({ data, height = 180, formatValue = compactNumber, tone = 'plum', className }) {
  const [active, setActive] = useState(null)
  if (!data?.length) return null
  const max = Math.max(...data.map((d) => d.value)) * 1.1

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-end gap-2" style={{ height }}>
        {data.map((d, i) => (
          <div
            key={d.label}
            className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            {active === i && (
              <div className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-cream-300 bg-white px-2.5 py-1.5 text-center shadow-[var(--shadow-lift)]">
                <p className="text-[10.5px] text-ink-500">{d.label}</p>
                <p className="text-[12.5px] font-extrabold text-ink-900">{formatValue(d.value)}</p>
              </div>
            )}
            <div
              className={cn(
                'w-full rounded-t-lg transition-all duration-300',
                tone === 'gold'
                  ? 'bg-gradient-to-t from-gold-500 to-gold-300'
                  : 'bg-gradient-to-t from-plum-800 to-plum-500',
                active === i && 'opacity-85',
              )}
              style={{ height: `${Math.max(4, (d.value / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {data.map((d) => (
          <span key={d.label} className="min-w-0 flex-1 truncate text-center text-[11px] font-semibold text-ink-400">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Donut chart                                                                */
/* -------------------------------------------------------------------------- */

const DONUT_COLORS = ['#4d2760', '#c9a34e', '#7d4796', '#e8ce86', '#9a68b1', '#ab8232', '#d5bce0']

export function DonutChart({ data, size = 190, thickness = 26, centerLabel, centerValue, className }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <div className={cn('flex flex-wrap items-center gap-6', className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f3eee3"
            strokeWidth={thickness}
          />
          {data.map((d, i) => {
            const length = (d.value / total) * circumference
            const dash = `${length} ${circumference - length}`
            const el = (
              <circle
                key={d.key}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
                strokeWidth={thickness}
                strokeDasharray={dash}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              />
            )
            offset += length
            return el
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="font-display text-[24px] font-extrabold leading-none">{centerValue}</p>
            <p className="mt-1 text-[11px] font-semibold text-ink-500">{centerLabel}</p>
          </div>
        </div>
      </div>

      <ul className="min-w-[180px] flex-1 space-y-2">
        {data.map((d, i) => (
          <li key={d.key} className="flex items-center gap-2.5 text-[12.5px]">
            <span
              className="size-3 shrink-0 rounded-sm"
              style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }}
            />
            <span className="min-w-0 flex-1 truncate text-ink-700">{d.key}</span>
            <span className="font-bold text-ink-900">{d.value}</span>
            <span className="w-10 text-right text-[11px] text-ink-400">
              {Math.round((d.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Sparkline                                                                  */
/* -------------------------------------------------------------------------- */

export function Sparkline({ values, tone = '#c9a34e', className, width = 96, height = 30 }) {
  if (!values?.length) return null
  const max = Math.max(...values)
  const min = Math.min(...values)
  const stepX = width / Math.max(1, values.length - 1)
  const path = values
    .map((v, i) => {
      const x = i * stepX
      const y = height - ((v - min) / Math.max(1, max - min)) * (height - 6) - 3
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cn('overflow-visible', className)} style={{ width, height }}>
      <path d={path} fill="none" stroke={tone} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
