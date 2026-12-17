import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import {
  Button,
  Field,
  InfoNote,
  Input,
  Modal,
  SectionCard,
  Select,
  Switch,
} from '@/components/ui'
import { MiniCalendar, MonthGrid } from '@/components/feature/MiniCalendar'
import { useApp } from '@/context/AppContext'
import { providerKpis } from '@/data/mock'
import { formatDate, formatMonthYear, ghsShort, toISODate } from '@/lib/utils'

const NOTICE_OPTIONS = [1, 2, 3, 5, 7, 10, 14, 21, 30]

function eachDay(fromIso, toIso) {
  const out = []
  if (!fromIso || !toIso) return out
  const start = new Date(fromIso)
  const end = new Date(toIso)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return out
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) out.push(toISODate(d))
  return out
}

export default function ProviderCalendar() {
  const { providerAccount, providerBookings, pushToast } = useApp()

  const [blocked, setBlocked] = useState(() => [...(providerAccount?.availability?.blocked || [])])
  const [gridMonth, setGridMonth] = useState(() => new Date(2026, 11, 1))
  const [lastMinute, setLastMinute] = useState(providerKpis.acceptanceLastMinute)
  const [noticeDays, setNoticeDays] = useState(providerAccount?.availability?.noticeDays ?? 7)

  const [blockOpen, setBlockOpen] = useState(false)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [reason, setReason] = useState('')
  const [rangeError, setRangeError] = useState('')

  const bookedDates = useMemo(
    () =>
      providerBookings
        .filter((b) => b.status === 'confirmed' || b.status === 'completed')
        .map((b) => b.eventDate),
    [providerBookings],
  )

  const commitments = useMemo(
    () =>
      providerBookings
        .filter((b) => b.status === 'confirmed')
        .sort((a, b) => a.eventDate.localeCompare(b.eventDate)),
    [providerBookings],
  )

  const summary = useMemo(() => {
    const daysInMonth = new Date(2026, 12, 0).getDate()
    const booked = bookedDates.filter((d) => d.startsWith('2026-12')).length
    const blockedCount = blocked.filter((d) => d.startsWith('2026-12')).length
    return {
      daysInMonth,
      booked,
      blocked: blockedCount,
      available: Math.max(0, daysInMonth - booked - blockedCount),
    }
  }, [blocked, bookedDates])

  function toggleDay(iso) {
    setBlocked((prev) => (prev.includes(iso) ? prev.filter((d) => d !== iso) : [...prev, iso]))
  }

  function submitBlock() {
    const days = eachDay(from, to)
    if (!days.length) {
      setRangeError('Please choose a valid start and end date.')
      return
    }
    const clash = days.filter((d) => bookedDates.includes(d))
    if (clash.length) {
      setRangeError(
        `That range overlaps ${clash.length} confirmed booking${clash.length > 1 ? 's' : ''} (${formatDate(clash[0])}). You cannot block a booked date.`,
      )
      return
    }
    setBlocked((prev) => Array.from(new Set([...prev, ...days])))
    pushToast({
      title: 'Dates blocked',
      description: `${days.length} day${days.length > 1 ? 's' : ''} marked unavailable${reason ? ` — ${reason}` : ''}.`,
    })
    setBlockOpen(false)
    setFrom('')
    setTo('')
    setReason('')
    setRangeError('')
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
      {/* Calendar */}
      <SectionCard
        title="Availability Calendar"
        subtitle="Dec 2026 · click a day to toggle unavailable"
        icon={CalendarDays}
        bodyClassName="p-5"
      >
        <MiniCalendar booked={bookedDates} blocked={blocked} initialMonth={new Date(2026, 11, 1)} legend />
        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-cream-200 pt-4">
          <div className="rounded-xl bg-emerald-50 px-3 py-2.5 text-center">
            <p className="text-[18px] font-extrabold text-emerald-700">{summary.available}</p>
            <p className="text-[11px] font-semibold text-emerald-700/80">Available days</p>
          </div>
          <div className="rounded-xl bg-plum-50 px-3 py-2.5 text-center">
            <p className="text-[18px] font-extrabold text-plum-800">{summary.booked}</p>
            <p className="text-[11px] font-semibold text-plum-700/80">Booked days</p>
          </div>
          <div className="rounded-xl bg-rose-50 px-3 py-2.5 text-center">
            <p className="text-[18px] font-extrabold text-rose-700">{summary.blocked}</p>
            <p className="text-[11px] font-semibold text-rose-700/80">Blocked days</p>
          </div>
        </div>

        {/* Month grid editor */}
        <div className="mt-5 rounded-xl border border-cream-200 bg-cream-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[13px] font-bold text-ink-800">Toggle blocked days · {formatMonthYear(gridMonth)}</p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setGridMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
                className="grid size-7 place-items-center rounded-lg border border-cream-300 bg-white text-ink-600 hover:text-plum-700"
                aria-label="Previous month"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setGridMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
                className="grid size-7 place-items-center rounded-lg border border-cream-300 bg-white text-ink-600 hover:text-plum-700"
                aria-label="Next month"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
          <MonthGrid month={gridMonth} blocked={blocked} onToggle={toggleDay} />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button icon={CalendarPlus} onClick={() => setBlockOpen(true)}>
            Block a date range
          </Button>
          <Button
            variant="outline"
            icon={Trash2}
            onClick={() => {
              setBlocked([])
              pushToast({ title: 'Cleared blocked dates', description: 'All unavailable dates were removed.' })
            }}
          >
            Clear all blocked
          </Button>
        </div>
      </SectionCard>

      {/* Side panel */}
      <div className="space-y-5">
        <SectionCard title="Booking Preferences" icon={Clock}>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-3">
            <div>
              <p className="text-[13px] font-bold text-ink-800">Accepting last-minute bookings</p>
              <p className="text-[11.5px] text-ink-500">{lastMinute ? 'YES' : 'NO'}</p>
            </div>
            <Switch
              checked={lastMinute}
              onChange={(v) => {
                setLastMinute(v)
                pushToast({
                  title: v ? 'Last-minute bookings enabled' : 'Last-minute bookings disabled',
                  description: 'Clients will see this preference on your profile.',
                })
              }}
            />
          </div>
          <div className="mt-4">
            <Field label="Minimum notice (days)">
              <Select value={noticeDays} onChange={(e) => setNoticeDays(Number(e.target.value))}>
                {NOTICE_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n} day{n > 1 ? 's' : ''}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </SectionCard>

        <SectionCard
          title="Upcoming Commitments"
          subtitle={`${commitments.length} confirmed booking${commitments.length === 1 ? '' : 's'}`}
          icon={CalendarDays}
          bodyClassName="p-0"
        >
          {commitments.length ? (
            <ul className="divide-y divide-cream-100">
              {commitments.map((b) => (
                <li key={b.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-plum-800 text-center text-gold-200">
                    <span className="block text-[15px] font-extrabold leading-none">
                      {new Date(b.eventDate).getDate()}
                    </span>
                    <span className="block text-[9.5px] uppercase tracking-wide">
                      {new Date(b.eventDate).toLocaleDateString('en-GB', { month: 'short' })}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-ink-900">{b.clientName}</p>
                    <p className="flex items-center gap-1 truncate text-[11.5px] text-ink-500">
                      <Clock className="size-3" /> {b.eventTime}
                      <MapPin className="ml-1 size-3" /> {b.venue}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12.5px] font-extrabold text-ink-900">{ghsShort(b.fee)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-6 text-center text-[12.5px] text-ink-500">No confirmed bookings yet.</p>
          )}
        </SectionCard>

        <InfoNote tone="blue" icon={RefreshCw}>
          <p className="font-semibold text-sky-800">iCal / Google Calendar sync</p>
          <p className="mt-1">
            Subscribe to your StageLink availability feed so blocked dates stay in sync across devices.
          </p>
          <Button
            size="sm"
            variant="outline"
            icon={ExternalLink}
            className="mt-2.5"
            onClick={() =>
              pushToast({
                title: 'Calendar subscription copied',
                description: 'Paste the iCal link into Google Calendar or Apple Calendar.',
              })
            }
          >
            Subscribe
          </Button>
        </InfoNote>
      </div>

      {/* Block dates modal */}
      <Modal
        open={blockOpen}
        onClose={() => {
          setBlockOpen(false)
          setRangeError('')
        }}
        title="Block dates"
        subtitle="Mark a date range as unavailable for bookings"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setBlockOpen(false)
                setRangeError('')
              }}
            >
              Cancel
            </Button>
            <Button icon={CalendarPlus} onClick={submitBlock}>
              Block dates
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="From" required>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </Field>
            <Field label="To" required>
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </Field>
          </div>
          <Field label="Reason" hint="Optional — visible to you only.">
            <Input
              placeholder="e.g. Rest day, equipment maintenance, other engagement"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </Field>
          {rangeError && <InfoNote tone="amber" icon={AlertTriangle}>{rangeError}</InfoNote>}
        </div>
      </Modal>
    </div>
  )
}
