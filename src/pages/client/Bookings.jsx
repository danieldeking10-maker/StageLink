import { useMemo, useState } from 'react'
import {
  CalendarDays,
  CreditCard,
  Eye,
  MapPin,
  MessageSquare,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import {
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  ProgressBar,
  Select,
  StatusPill,
  Tabs,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { getProviderById } from '@/data/mock'
import { formatDate, ghs, ghsShort } from '@/lib/utils'

const CANCEL_REASONS = [
  'Change of event date',
  'Event cancelled by organiser',
  'Found another performer',
  'Budget changed',
  'Booked by mistake',
  'Other',
]

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const STATUS_GROUPS = {
  pending: ['pending', 'accepted'],
  confirmed: ['confirmed'],
  completed: ['completed'],
  cancelled: ['cancelled', 'declined'],
}

const SORTS = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  event: (a, b) => new Date(a.eventDate) - new Date(b.eventDate),
  amount: (a, b) => b.fee - a.fee,
}

export default function ClientBookings() {
  const { myBookings, cancelBooking } = useApp()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [reason, setReason] = useState(CANCEL_REASONS[0])
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const tabs = TABS.map((t) => ({
    ...t,
    count:
      t.value === 'all'
        ? myBookings.length
        : myBookings.filter((b) => STATUS_GROUPS[t.value].includes(b.status)).length,
  }))

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return myBookings
      .filter((b) => (tab === 'all' ? true : STATUS_GROUPS[tab].includes(b.status)))
      .filter((b) =>
        !q
          ? true
          : [b.providerName, b.code, b.eventType, b.venue, b.city, b.serviceName]
              .join(' ')
              .toLowerCase()
              .includes(q),
      )
      .sort(SORTS[sort])
  }, [myBookings, tab, query, sort])

  function closeCancel() {
    setCancelTarget(null)
    setReason(CANCEL_REASONS[0])
    setNote('')
    setError('')
  }

  function confirmCancel() {
    if (!reason) {
      setError('Please choose a reason for cancelling.')
      return
    }
    cancelBooking(cancelTarget.id, note ? `${reason} — ${note}` : reason)
    closeCancel()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Bookings"
        title="Bookings"
        description="Track every request, deposit and confirmed performance in one place."
        breadcrumb={[{ label: 'Client Dashboard', to: '/client' }, { label: 'My Bookings' }]}
        actions={
          <Button to="/client/explore" variant="outline" icon={Search}>
            Find new talent
          </Button>
        }
      />

      {/* ------------------------------- Filters -------------------------------- */}
      <Card className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bookings…"
              className="h-10 pl-9 sm:w-64"
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 shrink-0 text-ink-400" />
            <Select value={sort} onChange={(e) => setSort(e.target.value)} className="h-10 sm:w-44">
              <option value="newest">Newest first</option>
              <option value="event">Event date</option>
              <option value="amount">Highest amount</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* ------------------------------- List ----------------------------------- */}
      {filtered.length === 0 ? (
        <Card padded={false}>
          <EmptyState
            icon={CalendarDays}
            title="No bookings match your filters"
            description="Try a different status tab or clear the search to see all of your bookings."
            action={
              <Button
                variant="outline"
                icon={X}
                onClick={() => {
                  setTab('all')
                  setQuery('')
                }}
              >
                Reset filters
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const provider = getProviderById(b.providerId)
            const total = b.fee + b.platformFee
            const outstanding = Math.max(0, total - b.amountPaid)
            const depositOutstanding = outstanding > 0 && b.amountPaid < b.depositAmount + b.platformFee
            const closable = !['completed', 'cancelled', 'declined'].includes(b.status)

            return (
              <Card key={b.id} className="animate-rise">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  {/* Provider */}
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <img
                      src={provider?.avatar}
                      alt={b.providerName}
                      className="size-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[15px] font-bold text-ink-900">{b.providerName}</h3>
                        <StatusPill status={b.status} label={b.statusLabel} />
                      </div>
                      <p className="truncate text-[12.5px] text-ink-500">
                        {provider?.tagline || b.providerTagline}
                      </p>

                      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-[12.5px] sm:grid-cols-2">
                        <div className="flex items-center gap-1.5 text-ink-600">
                          <CalendarDays className="size-3.5 text-plum-600" />
                          {formatDate(b.eventDate)} · {b.eventTime}
                        </div>
                        <div className="flex items-center gap-1.5 text-ink-600">
                          <MapPin className="size-3.5 text-plum-600" />
                          {b.venue}, {b.city}
                        </div>
                        <div className="text-ink-600">
                          <span className="font-semibold text-ink-700">Event:</span> {b.eventType}
                        </div>
                        <div className="text-ink-600">
                          <span className="font-semibold text-ink-700">Service:</span> {b.serviceName}
                        </div>
                        <div className="text-ink-600">
                          <span className="font-semibold text-ink-700">Booking ID:</span> {b.code}
                        </div>
                      </dl>
                    </div>
                  </div>

                  {/* Amounts */}
                  <div className="w-full shrink-0 rounded-2xl border border-cream-300 bg-cream-50 p-4 lg:w-72">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-400">Total</p>
                        <p className="text-[12.5px] font-extrabold text-ink-900">{ghsShort(total)}</p>
                      </div>
                      <div>
                        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-400">Deposit</p>
                        <p className="text-[12.5px] font-extrabold text-ink-900">{ghsShort(b.depositAmount)}</p>
                      </div>
                      <div>
                        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-400">Paid</p>
                        <p className="text-[12.5px] font-extrabold text-emerald-600">{ghsShort(b.amountPaid)}</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <ProgressBar
                        label="Payment progress"
                        showValue
                        value={(b.amountPaid / total) * 100}
                      />
                    </div>
                    {outstanding > 0 && (
                      <p className="mt-2 text-[12px] text-ink-600">
                        Remaining balance{' '}
                        <span className="font-bold text-ink-900">{ghs(outstanding)}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-cream-200 pt-4">
                  {depositOutstanding && (
                    <Button to={`/client/checkout/${b.id}`} size="sm" icon={CreditCard}>
                      Pay Deposit
                    </Button>
                  )}
                  {!depositOutstanding && outstanding > 0 && closable && (
                    <Button to={`/client/checkout/${b.id}`} size="sm" variant="secondary" icon={CreditCard}>
                      Pay Balance
                    </Button>
                  )}
                  <Button to={`/client/bookings/${b.id}`} size="sm" variant="outline" icon={Eye}>
                    View Details
                  </Button>
                  <Button to="/client/messages" size="sm" variant="ghost" icon={MessageSquare}>
                    Message Performer
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={X}
                    className="text-rose-600 hover:bg-rose-50"
                    onClick={() => setCancelTarget(b)}
                  >
                    Cancel Booking
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* ---------------------------- Cancel modal ------------------------------ */}
      <Modal
        open={!!cancelTarget}
        onClose={closeCancel}
        title="Cancel this booking?"
        subtitle={cancelTarget ? `${cancelTarget.providerName} · ${cancelTarget.code}` : ''}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={closeCancel}>
              Keep booking
            </Button>
            <Button variant="danger" icon={X} onClick={confirmCancel}>
              Confirm cancellation
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Reason for cancellation" required error={error}>
            <Select value={reason} onChange={(e) => setReason(e.target.value)}>
              {CANCEL_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Additional details" hint="Optional — helps the performer and our support team.">
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Share any context about this cancellation…"
            />
          </Field>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[12.5px] leading-relaxed text-amber-800">
            Cancellations more than 14 days before the event are refunded in full. Within 14 days a deposit
            deduction may apply per the provider&apos;s terms.
          </div>
        </div>
      </Modal>
    </div>
  )
}
