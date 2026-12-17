/**
 * Small formatting / class-name helpers shared across StageLink.
 */

export function cn(...parts) {
  return parts.filter(Boolean).join(' ')
}

/** GHS 5,500.00 */
export function ghs(value, { decimals = 2 } = {}) {
  const n = Number(value) || 0
  return `GHS ${n.toLocaleString('en-GH', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

/** GHS 5,500 — for compact stat tiles and price ranges */
export function ghsShort(value) {
  const n = Number(value) || 0
  return `GHS ${n.toLocaleString('en-GH', { maximumFractionDigits: 0 })}`
}

export function compactNumber(value) {
  const n = Number(value) || 0
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}K`
  return `${n}`
}

const DATE_OPTS = { day: 'numeric', month: 'short', year: 'numeric' }

export function formatDate(input) {
  if (!input) return '—'
  const d = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString('en-GB', DATE_OPTS)
}

export function formatDateLong(input) {
  if (!input) return '—'
  const d = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatMonthYear(input) {
  const d = input instanceof Date ? input : new Date(input)
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

export function toISODate(date) {
  const d = date instanceof Date ? date : new Date(date)
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function relativeTime(input) {
  const d = input instanceof Date ? input : new Date(input)
  const diff = Date.now() - d.getTime()
  const mins = Math.round(diff / 60000)
  if (Math.abs(mins) < 1) return 'just now'
  if (Math.abs(mins) < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (Math.abs(hours) < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (Math.abs(days) < 7) return `${days}d ago`
  return formatDate(d)
}

export function initials(name = '') {
  return name
    .replace(/[^a-zA-Z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

/**
 * Deterministic image helper.
 * All artwork is generated through the StageLink text-to-image service so the
 * prototype never falls back to a grey placeholder.
 */
export function img(prompt, size = 'landscape_4_3') {
  return `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    prompt,
  )}&image_size=${size}`
}

export function pluralize(count, singular, plural) {
  return count === 1 ? singular : plural || `${singular}s`
}

export function slugify(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}
