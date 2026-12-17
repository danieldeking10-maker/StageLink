import { useMemo, useState } from 'react'
import {
  CalendarCheck,
  Search,
  Download,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Banknote,
  Lock,
  Unlock,
  MessageSquare,
  Scale,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  DataTable,
  Field,
  Input,
  Modal,
  PageHeader,
  Pagination,
  SectionCard,
  Select,
  StatusPill,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { adminBookings, disputes } from '@/data/mock'
import { GH_CITIES } from '@/lib/constants'
import { cn, formatDate, ghsShort } from '@/lib/utils'

const PAGE_SIZE = 6

const disputeCodes = new Set(
  disputes.flatMap((d) => (d.subject.match(/#SL-[0-9-]+/g) || []).map((c) => c.split('-').pop())),
)
const isDisputed = (b) => disputeCodes.has(b.code.split('-').pop())

const QUICK = [
  { key: 'total', label: 'Total', icon: CalendarCheck, tone: 'plum', test: () => true },
  { key: 'pending', label: 'Pending', icon: Clock, tone: 'amber', test: (b) => b.status === 'pending' },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2, tone: 'green', test: (b) => b.status === 'confirmed' },
  { key: 'completed', label: 'Completed', icon: CheckCircle2, tone: 'green', test: (b) => b.status === 'completed' },
  { key: 'cancelled', label: 'Cancelled', icon: XCircle, tone: 'red', test: (b) => b.status === 'cancelled' },
  { key: 'disputed', label: 'Disputed', icon: AlertTriangle, tone: 'red', test: isDisputed },
]

export default function Bookings() {
  const { pushToast } = useApp()
  const [rows, setRows] = useState(adminBookings)
  const [q, setQ] = useState('')
  const [quick, setQuick] = useState('total')
  const [status, setStatus] = useState('All')
  const [eventType, setEventType] = useState('All')
  const [city, setCity] = useState('All')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const eventTypes = useMemo(() => [...new Set(rows.map((b) => b.eventType))].sort(), [rows])
  const quickTest = QUICK.find((t) => t.key === quick)?.test || (() => true)

  const filtered = useMemo(
    () =>
      rows.filter((b) => {
        const text = `${b.code} ${b.clientLabel} ${b.providerLabel}`.toLowerCase()
        if (q && !text.includes(q.toLowerCase())) return false
        if (!quickTest(b)) return false
        if (status !== 'All' && b.status !== status) return false
        if (eventType !== 'All' && b.eventType !== eventType) return false
        if (city !== 'All' && b.city !== city) return false
        if (from && b.eventDate < from) return false
        if (to && b.eventDate > to) return false
        return true
      }),
    [rows, q, quickTest, status, eventType, city, from, to],
  )

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const paged = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  function act(patch, toast) {
    setRows((prev) => prev.map((b) => (b.id === detail.id ? { ...b, ...patch } : b)))
    pushToast(toast)
  }

  function releaseEscrow() {
    const balance = detail.fee - detail.amountPaid
    act(
      { amountPaid: detail.fee, status: 'completed', statusLabel: 'Completed · Escrow released' },
      { tone: 'green', title: 'Escrow released', description: `${ghsShort(balance)} released to ${detail.providerLabel}.` },
    )
    setConfirm(null)
  }

  const columns = [
    { key: 'code', header: 'Code', render: (r) => <span className="font-mono text-[12.5px] font-bold text-plum-800">{r.code}</span> },
    { key: 'client', header: 'Client', render: (r) => <span className="font-medium">{r.clientLabel}</span> },
    { key: 'provider', header: 'Provider', render: (r) => <span className="font-medium">{r.providerLabel}</span> },
    { key: 'eventType', header: 'Event type', render: (r) => <span className="text-ink-600">{r.eventType}</span> },
    {
      key: 'date',
      header: 'Date & time',
      render: (r) => (
        <span className="whitespace-nowrap text-ink-600">
          {formatDate(r.eventDate)} · {r.eventTime}
        </span>
      ),
    },
    {
      key: 'venue',
      header: 'Venue / City',
      render: (r) => (
        <span className="text-ink-600">
          <span className="block truncate">{r.venue}</span>
          <span className="text-[11.5px] text-ink-400">{r.city}</span>
        </span>
      ),
    },
    { key: 'fee', header: 'Fee', align: 'right', render: (r) => <span className="font-semibold">{ghsShort(r.fee)}</span> },
    { key: 'paid', header: 'Paid', align: 'right', render: (r) => <span className="text-ink-600">{ghsShort(r.amountPaid)}</span> },
    {
      key: 'balance',
      header: 'Balance',
      align: 'right',
      render: (r) => <span className={cn('font-semibold', r.fee - r.amountPaid > 0 ? 'text-amber-700' : 'text-emerald-700')}>{ghsShort(r.fee - r.amountPaid)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusPill status={r.status} label={r.statusLabel || r.status} />
          {isDisputed(r) && <Badge tone="red" dot>Disputed</Badge>}
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (r) => (
        <Button variant="ghost" size="xs" icon={Eye} onClick={() => setDetail(r)}>
          View
        </Button>
      ),
    },
  ]

  const balance = detail ? detail.fee - detail.amountPaid : 0

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations"
        title="Bookings Monitor"
        description="Track every booking across the marketplace, oversee escrow balances and intervene when needed."
        actions={
          <Button variant="outline" size="sm" icon={Download} onClick={() => pushToast({ title: 'Export queued', description: 'Booking ledger CSV is being prepared.' })}>
            Export bookings
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {QUICK.map((t) => {
          const count = rows.filter(t.test).length
          const active = quick === t.key
          return (
            <button key={t.key} type="button" onClick={() => { setQuick(t.key); setPage(1) }} className="text-left">
              <Card className={cn('transition', active ? 'border-gold-500 shadow-[0_0_0_1px_var(--color-gold-500)]' : 'hover:border-plum-200')}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12px] font-semibold text-ink-500">{t.label}</p>
                  <t.icon className="size-4 text-ink-400" />
                </div>
                <p className="mt-2 font-display text-[22px] font-extrabold text-ink-900">{count}</p>
              </Card>
            </button>
          )
        })}
      </div>

      <SectionCard bodyClassName="p-0">
        <div className="grid gap-3 border-b border-cream-200 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <Field label="Search" className="sm:col-span-2 xl:col-span-1">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
              <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="Code, client or provider" className="pl-9" />
            </div>
          </Field>
          <Field label="Status">
            <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
              <option value="All">All</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </Field>
          <Field label="Event type">
            <Select value={eventType} onChange={(e) => { setEventType(e.target.value); setPage(1) }}>
              <option value="All">All</option>
              {eventTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Field label="From">
            <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1) }} />
          </Field>
          <Field label="To">
            <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1) }} />
          </Field>
          <Field label="City">
            <Select value={city} onChange={(e) => { setCity(e.target.value); setPage(1) }}>
              <option value="All">All cities</option>
              {GH_CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
        </div>

        <DataTable columns={columns} rows={paged} onRowClick={(r) => setDetail(r)} empty="No bookings match the current filters." />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 px-5 py-4">
          <p className="text-[12.5px] text-ink-500">
            Showing {paged.length} of {filtered.length} bookings
          </p>
          <Pagination page={current} pages={pages} onChange={setPage} />
        </div>
      </SectionCard>

      {/* Booking detail */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Booking ${detail?.code || ''}`}
        subtitle={detail?.eventType}
        size="xl"
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button variant="ghost" size="sm" icon={Scale} to="/admin/disputes">
              View linked dispute
            </Button>
            <Button variant="outline" size="sm" icon={MessageSquare} onClick={() => pushToast({ title: 'Messages opened', description: `Opening a thread with ${detail?.clientLabel} and ${detail?.providerLabel}.` })}>
              Contact both parties
            </Button>
          </div>
        }
      >
        {detail && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="rounded-xl border border-cream-300 p-4">
                <p className="mb-3 text-[12.5px] font-bold text-ink-700">Parties</p>
                <div className="space-y-3 text-[13px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink-500">Client</span>
                    <span className="font-semibold text-ink-900">{detail.clientLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink-500">Provider</span>
                    <span className="font-semibold text-ink-900">{detail.providerLabel}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-cream-300 p-4">
                <p className="mb-3 text-[12.5px] font-bold text-ink-700">Event details</p>
                <dl className="space-y-2.5 text-[13px]">
                  {[
                    ['Date', `${formatDate(detail.eventDate)} · ${detail.eventTime}`],
                    ['Venue', detail.venue],
                    ['City', detail.city],
                    ['Service', detail.serviceName],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-3">
                      <span className="text-ink-500">{k}</span>
                      <span className="text-right font-medium text-ink-800">{v}</span>
                    </div>
                  ))}
                </dl>
                {detail.notes && <p className="mt-3 rounded-lg bg-cream-100 p-3 text-[12px] text-ink-600">{detail.notes}</p>}
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-cream-300 p-4">
                <p className="mb-3 text-[12.5px] font-bold text-ink-700">Payment breakdown</p>
                <dl className="space-y-2.5 text-[13px]">
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-500">Contract fee</dt>
                    <dd className="font-semibold">{ghsShort(detail.fee)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-500">Deposit ({detail.depositPct}%)</dt>
                    <dd className="font-semibold">{ghsShort(detail.depositAmount)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-500">Amount paid</dt>
                    <dd className="font-semibold">{ghsShort(detail.amountPaid)}</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-cream-200 pt-2.5">
                    <dt className="font-bold text-ink-800">Outstanding balance</dt>
                    <dd className={cn('font-bold', balance > 0 ? 'text-amber-700' : 'text-emerald-700')}>{ghsShort(balance)}</dd>
                  </div>
                </dl>
                <div className="mt-3 flex items-center gap-2">
                  <StatusPill status={detail.amountPaid > 0 && detail.status !== 'completed' ? 'escrow' : detail.status === 'completed' ? 'completed' : 'pending'} label={detail.amountPaid > 0 ? 'Funds in escrow' : 'No funds held'} />
                </div>
              </div>

              <div className="rounded-xl border border-cream-300 p-4">
                <p className="mb-3 text-[12.5px] font-bold text-ink-700">Timeline</p>
                <ol className="space-y-3">
                  {(detail.timeline || []).map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <span className={cn('mt-0.5 grid size-4 shrink-0 place-items-center rounded-full', step.done ? 'bg-emerald-500 text-white' : 'bg-cream-300')}>
                        {step.done && <CheckCircle2 className="size-3" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-ink-800">{step.label}</p>
                        <p className="text-[11.5px] text-ink-500">{step.at}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="flex flex-wrap gap-2 rounded-xl border border-cream-300 bg-cream-50 p-4">
                <Button variant="success" size="sm" icon={Unlock} onClick={() => setConfirm('release')}>
                  Release escrow balance
                </Button>
                <Button variant="secondary" size="sm" icon={CheckCircle2} onClick={() => act({ status: 'completed', statusLabel: 'Marked completed by admin' }, { tone: 'green', title: 'Marked completed', description: `${detail.code} was marked as completed.` })}>
                  Mark as completed
                </Button>
                <Button variant="danger" size="sm" icon={XCircle} onClick={() => act({ status: 'cancelled', statusLabel: 'Cancelled by admin' }, { tone: 'red', title: 'Booking cancelled', description: `${detail.code} was cancelled. Refund terms apply.` })}>
                  Cancel booking
                </Button>
                <Button variant="outline" size="sm" icon={Banknote} onClick={() => pushToast({ title: 'Payout scheduled', description: `Balance release for ${detail.code} queued for the next settlement.` })}>
                  Schedule payout
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Release escrow confirm */}
      <Modal
        open={confirm === 'release'}
        onClose={() => setConfirm(null)}
        title="Release escrow balance"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button variant="success" size="sm" icon={Unlock} onClick={releaseEscrow}>
              Release {ghsShort(balance)}
            </Button>
          </div>
        }
      >
        <div className="flex items-start gap-2.5 rounded-xl border border-plum-100 bg-plum-50 px-3.5 py-3 text-[12.5px] text-plum-800">
          <Lock className="mt-0.5 size-4 shrink-0" />
          <span>
            Release the outstanding balance of <strong>{ghsShort(balance)}</strong> from escrow to{' '}
            <strong>{detail?.providerLabel}</strong>? This settles the booking and cannot be undone.
          </span>
        </div>
      </Modal>
    </div>
  )
}
