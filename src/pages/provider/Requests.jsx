import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  MessageSquare,
  Search,
  X,
} from 'lucide-react'
import {
  Avatar,
  Button,
  EmptyState,
  Field,
  InfoNote,
  Input,
  Modal,
  Select,
  StatusPill,
  Tabs,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { formatDate, ghs, relativeTime } from '@/lib/utils'

const DECLINE_REASONS = [
  'Already booked',
  'Outside service area',
  'Budget mismatch',
  'Other',
]

function FeeStat({ label, value, tone = 'ink' }) {
  return (
    <div>
      <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
      <p
        className={
          tone === 'gold'
            ? 'mt-0.5 text-[13.5px] font-extrabold text-gold-700'
            : 'mt-0.5 text-[13.5px] font-extrabold text-ink-900'
        }
      >
        {value}
      </p>
    </div>
  )
}

export default function ProviderRequests() {
  const { providerAccount, providerBookings, pendingRequests, acceptBooking, declineBooking } = useApp()

  const [tab, setTab] = useState('new')
  const [declineTarget, setDeclineTarget] = useState(null)
  const [reason, setReason] = useState(DECLINE_REASONS[0])
  const [note, setNote] = useState('')

  const accepted = useMemo(
    () => providerBookings.filter((b) => b.status === 'accepted' || b.status === 'confirmed'),
    [providerBookings],
  )
  const declined = useMemo(
    () => providerBookings.filter((b) => b.status === 'declined'),
    [providerBookings],
  )

  const lists = {
    new: pendingRequests,
    accepted,
    declined,
    all: providerBookings,
  }

  const tabs = [
    { value: 'new', label: 'New', count: pendingRequests.length },
    { value: 'accepted', label: 'Accepted', count: accepted.length },
    { value: 'declined', label: 'Declined', count: declined.length },
    { value: 'all', label: 'All', count: providerBookings.length },
  ]

  const blockedDates = providerAccount?.availability?.blocked || []
  const confirmedDates = useMemo(
    () =>
      providerBookings
        .filter((b) => b.status === 'confirmed' || b.status === 'completed')
        .map((b) => b.eventDate),
    [providerBookings],
  )

  const rows = lists[tab] || []

  function openDecline(request) {
    setDeclineTarget(request)
    setReason(DECLINE_REASONS[0])
    setNote('')
  }

  function submitDecline() {
    if (!declineTarget) return
    declineBooking(declineTarget.id, note.trim() ? `${reason} — ${note.trim()}` : reason)
    setDeclineTarget(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
          <Input placeholder="Search requests" className="w-56 pl-9" />
        </div>
      </div>

      {rows.length ? (
        <div className="space-y-4">
          {rows.map((r) => {
            const isPending = r.status === 'pending'
            const conflict = isPending && (blockedDates.includes(r.eventDate) || confirmedDates.includes(r.eventDate))
            const commission = Math.round(r.fee * 0.1)
            return (
              <div
                key={r.id}
                className="rounded-2xl border border-cream-300 bg-white p-5 shadow-[var(--shadow-soft)] animate-rise"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar src={r.clientAvatar} name={r.clientName || 'Client'} size="lg" ring />
                    <div className="min-w-0">
                      <p className="text-[15px] font-extrabold text-ink-900">{r.clientName || 'Client'}</p>
                      <p className="mt-0.5 text-[12.5px] text-ink-600">
                        {r.eventType} · {r.serviceName}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-ink-500">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="size-3.5 text-plum-600" />
                          {formatDate(r.eventDate)} · {r.eventTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5 text-plum-600" />
                          {r.venue}, {r.city}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3.5 text-plum-600" />
                          {relativeTime(r.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusPill status={r.status} label={r.statusLabel} />
                    <span className="rounded-lg bg-cream-100 px-2.5 py-1 text-[11px] font-semibold text-ink-600">
                      {r.code}
                    </span>
                  </div>
                </div>

                {conflict && (
                  <InfoNote tone="amber" icon={AlertTriangle} className="mt-4">
                    <strong>Availability conflict:</strong> {formatDate(r.eventDate)} clashes with a
                    blocked date or an existing confirmed booking. Review your calendar before accepting.
                  </InfoNote>
                )}

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-cream-200 bg-cream-50 p-4 sm:grid-cols-4">
                  <FeeStat label="Base fee" value={ghs(r.fee)} />
                  <FeeStat label={`Deposit due (${r.depositPct}%)`} value={ghs(r.depositAmount)} />
                  <FeeStat label="StageLink commission" value={ghs(commission)} />
                  <FeeStat label="Your net payout" value={ghs(r.fee - commission)} tone="gold" />
                </div>

                {r.notes && (
                  <blockquote className="mt-4 flex gap-2.5 rounded-xl border-l-[3px] border-gold-400 bg-gold-50/60 px-4 py-3">
                    <MessageSquare className="mt-0.5 size-4 shrink-0 text-gold-600" />
                    <p className="text-[12.5px] italic leading-relaxed text-ink-700">“{r.notes}”</p>
                  </blockquote>
                )}

                {isPending ? (
                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-cream-100 pt-4">
                    <Button variant="outline" icon={X} onClick={() => openDecline(r)}>
                      Decline
                    </Button>
                    <Button variant="success" icon={Check} onClick={() => acceptBooking(r.id)}>
                      Accept Request
                    </Button>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cream-100 pt-4 text-[12px] text-ink-500">
                    <span>Received {relativeTime(r.createdAt)}</span>
                    <span className="font-semibold text-ink-700">Awaiting deposit payment</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-cream-300 bg-white shadow-[var(--shadow-soft)]">
          <EmptyState
            icon={tab === 'declined' ? X : CalendarDays}
            title={
              tab === 'new'
                ? 'No new requests'
                : tab === 'accepted'
                  ? 'No accepted bookings yet'
                  : tab === 'declined'
                    ? 'Nothing declined'
                    : 'No booking requests'
            }
            description={
              tab === 'new'
                ? "You're all caught up. New client enquiries will show up here."
                : 'Requests you accept or decline will be listed in this tab.'
            }
          />
        </div>
      )}

      {/* Decline modal */}
      <Modal
        open={Boolean(declineTarget)}
        onClose={() => setDeclineTarget(null)}
        title="Decline booking request"
        subtitle={declineTarget ? `${declineTarget.clientName} · ${declineTarget.code}` : ''}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeclineTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" icon={X} onClick={submitDecline}>
              Confirm Decline
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <InfoNote tone="amber" icon={AlertTriangle}>
            Declining notifies the client immediately and cannot be undone.
          </InfoNote>
          <Field label="Reason for declining" required>
            <Select value={reason} onChange={(e) => setReason(e.target.value)}>
              {DECLINE_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Optional message to the client" hint="A short, polite note helps keep your rating high.">
            <Textarea
              rows={3}
              placeholder="Let the client know why you can't take this booking…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
