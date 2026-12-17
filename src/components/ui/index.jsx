import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Check, ChevronDown, Loader2, Star } from 'lucide-react'
import { cn, initials } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/* Tones                                                                      */
/* -------------------------------------------------------------------------- */

export const TONES = {
  gold: 'bg-gold-100 text-gold-800 border-gold-200',
  plum: 'bg-plum-100 text-plum-800 border-plum-200',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-rose-50 text-rose-700 border-rose-200',
  blue: 'bg-sky-50 text-sky-700 border-sky-200',
  grey: 'bg-cream-200 text-ink-700 border-cream-300',
  dark: 'bg-plum-800 text-gold-200 border-plum-700',
}

export const DOT_TONES = {
  gold: 'bg-gold-500',
  plum: 'bg-plum-600',
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-rose-500',
  blue: 'bg-sky-500',
  grey: 'bg-ink-400',
  dark: 'bg-plum-800',
}

/* -------------------------------------------------------------------------- */
/* Badge / Pill                                                               */
/* -------------------------------------------------------------------------- */

export function Badge({ tone = 'grey', children, className, icon: Icon, dot = false }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide',
        TONES[tone] || TONES.grey,
        className,
      )}
    >
      {dot && <span className={cn('size-1.5 rounded-full', DOT_TONES[tone])} />}
      {Icon && <Icon className="size-3.5" strokeWidth={2.4} />}
      {children}
    </span>
  )
}

export function StatusPill({ status, label, className }) {
  const map = {
    pending: 'amber',
    accepted: 'plum',
    deposit_due: 'amber',
    confirmed: 'green',
    completed: 'green',
    cancelled: 'red',
    declined: 'red',
    rescheduled: 'blue',
    active: 'green',
    suspended: 'red',
    deactivated: 'grey',
    approved: 'green',
    rejected: 'red',
    escrow: 'plum',
    failed: 'red',
    refunded: 'blue',
    open: 'red',
    investigating: 'amber',
    resolved: 'green',
    scheduled: 'blue',
    sent: 'green',
    dismissed: 'grey',
    actioned: 'plum',
    critical: 'red',
    high: 'amber',
    medium: 'blue',
    low: 'grey',
  }
  const tone = map[status] || 'grey'
  return (
    <Badge tone={tone} dot className={className}>
      {label || status}
    </Badge>
  )
}

/* -------------------------------------------------------------------------- */
/* Button                                                                     */
/* -------------------------------------------------------------------------- */

const BUTTON_VARIANTS = {
  primary:
    'bg-gradient-to-b from-gold-400 to-gold-600 text-plum-950 shadow-[var(--shadow-gold)] hover:from-gold-300 hover:to-gold-500 active:translate-y-px',
  secondary:
    'bg-plum-800 text-gold-100 hover:bg-plum-700 active:translate-y-px shadow-[var(--shadow-soft)]',
  outline:
    'border border-plum-200 bg-white text-plum-800 hover:border-plum-300 hover:bg-plum-50',
  ghost: 'text-ink-700 hover:bg-cream-200',
  subtle: 'bg-cream-200 text-ink-800 hover:bg-cream-300',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700',
  dark: 'bg-plum-950 text-gold-200 hover:bg-plum-900',
  link: 'text-plum-700 underline-offset-4 hover:underline px-0',
}

const BUTTON_SIZES = {
  xs: 'h-7 px-2.5 text-[11px] gap-1 rounded-lg',
  sm: 'h-9 px-3.5 text-[13px] gap-1.5 rounded-[10px]',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-xl',
}

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', className, children, to, href, icon: Icon, loading, disabled, fullWidth, ...rest },
  ref,
) {
  const classes = cn(
    'inline-flex items-center justify-center font-semibold transition-all duration-150 focus-ring disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap',
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    fullWidth && 'w-full',
    className,
  )

  const inner = (
    <>
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        Icon && <Icon className={cn(size === 'xs' ? 'size-3.5' : 'size-4')} strokeWidth={2.4} />
      )}
      {children}
    </>
  )

  if (to && !disabled) {
    return (
      <Link ref={ref} to={to} className={classes} {...rest}>
        {inner}
      </Link>
    )
  }
  if (href && !disabled) {
    return (
      <a ref={ref} href={href} className={classes} {...rest}>
        {inner}
      </a>
    )
  }
  return (
    <button ref={ref} className={classes} disabled={disabled || loading} {...rest}>
      {inner}
    </button>
  )
})

/* -------------------------------------------------------------------------- */
/* Cards & sections                                                           */
/* -------------------------------------------------------------------------- */

export function Card({ className, children, as: Tag = 'div', padded = true, ...rest }) {
  return (
    <Tag
      className={cn(
        'rounded-2xl border border-cream-300 bg-white shadow-[var(--shadow-soft)]',
        padded && 'p-5',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export function SectionCard({ title, subtitle, action, children, className, bodyClassName, icon: Icon }) {
  return (
    <Card padded={false} className={cn('overflow-hidden', className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cream-200 px-5 py-4">
          <div className="flex items-start gap-3">
            {Icon && (
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-plum-50 text-plum-700">
                <Icon className="size-4" strokeWidth={2.2} />
              </span>
            )}
            <div>
              <h3 className="text-[15px] font-bold">{title}</h3>
              {subtitle && <p className="mt-0.5 text-[12.5px] text-ink-500">{subtitle}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      <div className={cn('p-5', bodyClassName)}>{children}</div>
    </Card>
  )
}

export function StatCard({ label, value, sub, icon: Icon, tone = 'gold', trend, action }) {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12.5px] font-semibold text-ink-500">{label}</p>
        {Icon && (
          <span className={cn('grid size-9 place-items-center rounded-xl border', TONES[tone])}>
            <Icon className="size-4" strokeWidth={2.2} />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-[26px] font-extrabold tracking-tight text-ink-900">{value}</p>
      {(sub || trend) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {trend && (
            <span
              className={cn(
                'text-[12px] font-bold',
                String(trend).startsWith('-') ? 'text-rose-600' : 'text-emerald-600',
              )}
            >
              {trend}
            </span>
          )}
          {sub && <span className="text-[12px] text-ink-500">{sub}</span>}
        </div>
      )}
      {action && <div className="mt-3">{action}</div>}
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Form controls                                                              */
/* -------------------------------------------------------------------------- */

export function Field({ label, hint, error, required, children, className, htmlFor }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="flex items-center gap-1 text-[12.5px] font-semibold text-ink-700">
          {label}
          {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-[11.5px] font-medium text-rose-600">
          <AlertCircle className="size-3.5" /> {error}
        </p>
      ) : (
        hint && <p className="text-[11.5px] text-ink-500">{hint}</p>
      )}
    </div>
  )
}

const CONTROL_BASE =
  'w-full rounded-xl border border-cream-300 bg-white px-3.5 text-sm text-ink-900 placeholder:text-ink-400 transition focus-ring disabled:bg-cream-100 disabled:text-ink-500'

export const Input = forwardRef(function Input({ className, invalid, ...rest }, ref) {
  return (
    <input
      ref={ref}
      className={cn(CONTROL_BASE, 'h-11', invalid && 'border-rose-400 bg-rose-50/40', className)}
      {...rest}
    />
  )
})

export const Textarea = forwardRef(function Textarea({ className, rows = 4, ...rest }, ref) {
  return <textarea ref={ref} rows={rows} className={cn(CONTROL_BASE, 'py-2.5 leading-relaxed', className)} {...rest} />
})

export const Select = forwardRef(function Select({ className, children, ...rest }, ref) {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={cn(CONTROL_BASE, 'h-11 appearance-none pr-10', className)}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
    </div>
  )
})

export function Checkbox({ checked, onChange, label, description, className, id }) {
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-2.5 select-none', className)}>
      <span className="relative mt-0.5 flex size-5 shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          className="peer size-5 appearance-none rounded-md border border-cream-300 bg-white transition checked:border-plum-700 checked:bg-plum-700 focus-ring"
        />
        <Check className="pointer-events-none absolute size-3.5 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} />
      </span>
      {(label || description) && (
        <span>
          {label && <span className="block text-[13.5px] font-medium text-ink-800">{label}</span>}
          {description && <span className="mt-0.5 block text-[12px] text-ink-500">{description}</span>}
        </span>
      )}
    </label>
  )
}

export function RadioCard({ checked, onChange, title, subtitle, icon: Icon, badges, className }) {
  return (
    <button
      type="button"
      onClick={() => onChange?.(true)}
      className={cn(
        'flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition focus-ring',
        checked
          ? 'border-gold-500 bg-gold-50 shadow-[0_0_0_1px_var(--color-gold-500)]'
          : 'border-cream-300 bg-white hover:border-plum-200 hover:bg-cream-50',
        className,
      )}
    >
      <span
        className={cn(
          'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition',
          checked ? 'border-gold-600' : 'border-cream-300',
        )}
      >
        {checked && <span className="size-2.5 rounded-full bg-gold-600" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          {Icon && <Icon className="size-4 text-plum-700" />}
          <span className="text-[13.5px] font-bold text-ink-900">{title}</span>
        </span>
        {subtitle && <span className="mt-0.5 block text-[12px] text-ink-500">{subtitle}</span>}
        {badges && <span className="mt-2 flex flex-wrap gap-1.5">{badges}</span>}
      </span>
    </button>
  )
}

export function Switch({ checked, onChange, label, description, className, id }) {
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-center gap-3 select-none', className)}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange?.(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition focus-ring',
          checked ? 'bg-gold-500' : 'bg-cream-300',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-5 rounded-full bg-white shadow transition-all',
            checked ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </button>
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="block text-[13px] font-semibold text-ink-800">{label}</span>}
          {description && <span className="block text-[11.5px] text-ink-500">{description}</span>}
        </span>
      )}
    </label>
  )
}

/* -------------------------------------------------------------------------- */
/* Display primitives                                                         */
/* -------------------------------------------------------------------------- */

export function Avatar({ src, name = '', size = 'md', ring = false, className }) {
  const sizes = {
    xs: 'size-7 text-[10px]',
    sm: 'size-9 text-[11px]',
    md: 'size-11 text-sm',
    lg: 'size-14 text-base',
    xl: 'size-20 text-xl',
  }
  return (
    <span
      className={cn(
        'relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-plum-800 font-bold text-gold-200',
        sizes[size],
        ring && 'ring-2 ring-white ring-offset-2 ring-offset-cream-100',
        className,
      )}
    >
      {src ? (
        <img src={src} alt={name} loading="lazy" className="size-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  )
}

export function Stars({ value = 0, size = 'sm', showValue = false, count, className }) {
  const starSize = size === 'lg' ? 'size-4.5' : size === 'xs' ? 'size-3' : 'size-3.5'
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={cn(
              starSize,
              i <= Math.round(value) ? 'fill-gold-500 text-gold-500' : 'fill-cream-300 text-cream-300',
            )}
          />
        ))}
      </span>
      {showValue && <span className="text-[12.5px] font-bold text-ink-800">{value.toFixed(1)}</span>}
      {count != null && <span className="text-[12px] text-ink-500">({count})</span>}
    </span>
  )
}

export function ProgressBar({ value = 0, tone = 'gold', className, label, showValue }) {
  const tones = {
    gold: 'bg-gradient-to-r from-gold-400 to-gold-600',
    plum: 'bg-gradient-to-r from-plum-500 to-plum-700',
    green: 'bg-emerald-500',
  }
  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between text-[12px]">
          {label && <span className="font-semibold text-ink-700">{label}</span>}
          {showValue && <span className="font-bold text-ink-800">{Math.round(value)}%</span>}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-cream-200">
        <div
          className={cn('h-full rounded-full transition-all duration-500', tones[tone])}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  )
}

export function Tabs({ tabs, value, onChange, className, variant = 'pill' }) {
  if (variant === 'underline') {
    return (
      <div className={cn('flex gap-1 overflow-x-auto no-scrollbar border-b border-cream-300', className)}>
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => onChange(t.value)}
            className={cn(
              '-mb-px shrink-0 border-b-2 px-3.5 py-2.5 text-[13px] font-semibold transition',
              value === t.value
                ? 'border-gold-500 text-plum-800'
                : 'border-transparent text-ink-500 hover:text-plum-700',
            )}
          >
            {t.label}
            {t.count != null && <span className="ml-1.5 text-[11px] text-ink-400">{t.count}</span>}
          </button>
        ))}
      </div>
    )
  }
  return (
    <div className={cn('inline-flex flex-wrap gap-1 rounded-xl bg-cream-200 p-1', className)}>
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          onClick={() => onChange(t.value)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition',
            value === t.value ? 'bg-white text-plum-800 shadow-[var(--shadow-soft)]' : 'text-ink-600 hover:text-plum-700',
          )}
        >
          {t.label}
          {t.count != null && <span className="ml-1.5 text-[11px] opacity-70">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Chip({ active, children, className, ...rest }) {
  return (
    <button
      type="button"
      className={cn(
        'shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition focus-ring',
        active
          ? 'border-gold-400 bg-gold-100 text-plum-900'
          : 'border-plum-200/60 bg-white/5 text-plum-100 hover:border-gold-300/60 hover:text-gold-200',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      {Icon && (
        <span className="grid size-14 place-items-center rounded-2xl bg-cream-200 text-plum-600">
          <Icon className="size-6" strokeWidth={1.9} />
        </span>
      )}
      <h3 className="mt-4 text-[15px] font-bold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-[13px] text-ink-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md' }) {
  if (!open) return null
  const sizes = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-plum-950/60 backdrop-blur-sm animate-fade" onClick={onClose} />
      <div
        className={cn(
          'relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-[var(--shadow-lift)] animate-pop sm:rounded-3xl',
          sizes[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-cream-200 px-6 py-4">
          <div>
            <h3 className="text-base font-bold">{title}</h3>
            {subtitle && <p className="mt-0.5 text-[12.5px] text-ink-500">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-500 transition hover:bg-cream-200 focus-ring"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="border-t border-cream-200 px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

export function Pagination({ page, pages, onChange, className }) {
  const list = []
  for (let i = 1; i <= pages; i += 1) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) list.push(i)
    else if (list[list.length - 1] !== '…') list.push('…')
  }
  const base = 'grid h-8 min-w-8 place-items-center rounded-lg px-2 text-[12.5px] font-semibold transition'
  return (
    <div className={cn('flex items-center justify-center gap-1.5', className)}>
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className={cn(base, 'text-ink-600 hover:bg-cream-200 disabled:opacity-40')}
      >
        ‹ Previous
      </button>
      {list.map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} className="px-1 text-ink-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className={cn(
              base,
              p === page ? 'bg-plum-800 text-gold-100' : 'text-ink-600 hover:bg-cream-200',
            )}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
        className={cn(base, 'text-ink-600 hover:bg-cream-200 disabled:opacity-40')}
      >
        Next ›
      </button>
    </div>
  )
}

export function DataTable({ columns, rows, empty, className, rowClassName, onRowClick }) {
  if (!rows?.length) {
    return <div className={cn('py-8 text-center text-[13px] text-ink-500', className)}>{empty || 'No records'}</div>
  }
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="border-b border-cream-200">
            {columns.map((c) => (
              <th
                key={c.key}
                className={cn(
                  'whitespace-nowrap px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-wider text-ink-500',
                  c.align === 'right' && 'text-right',
                  c.align === 'center' && 'text-center',
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.id || i}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'border-b border-cream-100 last:border-0 transition',
                onRowClick && 'cursor-pointer hover:bg-cream-50',
                rowClassName?.(row),
              )}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn(
                    'px-4 py-3 align-middle text-[13px] text-ink-800',
                    c.align === 'right' && 'text-right',
                    c.align === 'center' && 'text-center',
                  )}
                >
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function InfoNote({ icon: Icon = AlertCircle, tone = 'plum', children, className }) {
  const map = {
    plum: 'bg-plum-50 text-plum-800 border-plum-100',
    gold: 'bg-gold-50 text-gold-800 border-gold-200',
    blue: 'bg-sky-50 text-sky-800 border-sky-100',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    green: 'bg-emerald-50 text-emerald-800 border-emerald-100',
  }
  return (
    <div className={cn('flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[12.5px] leading-relaxed', map[tone], className)}>
      <Icon className="mt-0.5 size-4 shrink-0" strokeWidth={2.2} />
      <div>{children}</div>
    </div>
  )
}

export function PageHeader({ eyebrow, title, description, actions, breadcrumb, className }) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        {breadcrumb && (
          <nav className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[12px] text-ink-500">
            {breadcrumb.map((b, i) => (
              <span key={b.label} className="flex items-center gap-1.5">
                {b.to ? (
                  <Link to={b.to} className="transition hover:text-plum-700">
                    {b.label}
                  </Link>
                ) : (
                  <span className={i === breadcrumb.length - 1 ? 'font-semibold text-plum-800' : ''}>{b.label}</span>
                )}
                {i < breadcrumb.length - 1 && <span className="text-ink-300">›</span>}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-gold-600">{eyebrow}</p>}
        <h1 className="mt-0.5 font-display text-[22px] font-extrabold tracking-tight sm:text-[26px]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[13.5px] text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
