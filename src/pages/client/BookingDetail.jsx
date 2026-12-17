import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  BadgeCheck,
  CalendarDays,
  CircleCheck,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  MessageSquare,
  Star,
  Tag,
  User,
  X,
} from 'lucide-react'
import {
  Button,
  Card,
  Field,
  InfoNote,
  Modal,
  PageHeader,
  ProgressBar,
  SectionCard,
  Select,
  StatusPill,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { getProviderById } from '@/data/mock'
import { cn, formatDate, formatDateLong, ghs } from '@/lib/utils'

const CANCEL_REASONS = [
  'Change of event date',
  'Event cancelled by organiser',
  'Found another performer',
  'Budget changed',
  'Other',
]

export default function BookingDetail() {
  const { id } = useParams()
  const { myBookings, bookingList, cancelBooking } = useApp()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [reason, setReason] = useState(CANCEL_REASONS[0])

  const booking = useMemo(
    () => bookingList.find((b) => b.id === id) || myBookings[0] || bookingList[0],
    [bookingList, myBookings, id],
  )
  const provider = booking ? getProviderById(booking.providerId) : null

  if (!booking) {
    return (
      <Card>
        <p className="py-8 text-center text-[13px] text-ink-500">This booking could not be found.</p>
      </Card>
    )
  }

  const total = booking.fee + booking.platformFee
  const outstanding = Math.max(0, total - booking.amountPaid)
  const depositOutstanding = booking.amountPaid < booking.depositAmount + booking.platformFee
  const closable = !['completed', 'cancelled', 'declined'].includes(booking.status)

  const details = [
    { icon: Tag, label: 'Event type', value: booking.eventType },
    { icon: CalendarDays, label: 'Event date', value: formatDateLong(booking.eventDate) },
    { icon: Clock, label: 'Start time', value: booking.eventTime },
    { icon: MapPin, label: 'Venue', value: `${booking.venue}, ${booking.city}` },
    { icon: FileText, label: 'Service package', value: booking.serviceName },
    { icon: User, label: 'Provider', value: booking.providerName },
  ]

  const summary = [
    { label: 'Base fee', value: booking.fee },
    { label: `Deposit due (${booking.depositPct}%)`, value: booking.depositAmount },
    { label: 'Platform service fee', value: booking.platformFee },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={booking.code}
        title={booking.eventType}
        description={`${booking.providerName} · ${booking.serviceName}`}
        breadcrumb={[
          { label: 'Client Dashboard', to: '/client' },
          { label: 'My Bookings', to: '/client/bookings' },
          { label: booking.code },
        ]}
        actions={<StatusPill status={booking.status} label={booking.statusLabel} />}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* ------------------------------- Left --------------------------------- */}
        <div className="space-y-5 lg:col-span-2">
          <SectionCard title="Event details" subtitle="Confirmed booking information" icon={CalendarDays}>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {details.map((d) => (
                <div key={d.label} className="flex items-start gap-3 rounded-2xl border border-cream-300 bg-cream-50 p-3.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700">
                    <d.icon className="size-4" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{d.label}</p>
                    <p className="mt-0.5 text-[13.5px] font-bold text-ink-900">{d.value}</p>
                  </div>
                </div>
              ))}
            </dl>

            {booking.notes && (
              <div className="mt-4 rounded-2xl border border-plum-100 bg-plum-50 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-plum-700">Notes &amp; requests</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-700">{booking.notes}</p>
              </div>
            )}
          </SectionCard>

          <SectionCard title="Booking progress" subtitle="Milestones on this booking" icon={Clock}>
            <ol className="relative space-y-5 pl-1">
              {booking.timeline.map((step, i) => {
                const last = i === booking.timeline.length - 1
                return (
                  <li key={`${step.label}-${i}`} className="relative flex gap-3.5">
                    {!last && (
                      <span
                        className={cn(
                          'absolute left-[13px] top-7 h-full w-0.5',
                          step.done ? 'bg-gold-400' : 'bg-cream-300',
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        'z-10 grid size-7 shrink-0 place-items-center rounded-full border-2',
                        step.done
                          ? 'border-gold-500 bg-gold-500 text-plum-950'
                          : 'border-cream-300 bg-white text-ink-300',
                      )}
                    >
                      {step.done ? (
                        <CircleCheck className="size-4" strokeWidth={2.8} />
                      ) : (
                        <span className="size-2 rounded-full bg-current" />
                      )}
                    </span>
                    <div className="min-w-0 pb-1">
                      <p className={cn('text-[13.5px] font-semibold', step.done ? 'text-ink-900' : 'text-ink-500')}>
                        {step.label}
                      </p>
                      <p className="text-[12px] text-ink-400">{step.at}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </SectionCard>

          <SectionCard title="Payment summary" subtitle="Escrow-protected breakdown" icon={CreditCard}>
            <div className="rounded-2xl border border-cream-300">
              <ul className="divide-y divide-cream-100">
                {summary.map((row) => (
                  <li key={row.label} className="flex items-center justify-between px-4 py-3 text-[13px]">
                    <span className="text-ink-600">{row.label}</span>
                    <span className="font-semibold text-ink-900">{ghs(row.value)}</span>
                  </li>
                ))}
                <li className="flex items-center justify-between bg-cream-50 px-4 py-3 text-[13.5px]">
                  <span className="font-bold text-ink-900">Total payable</span>
                  <span className="font-extrabold text-ink-900">{ghs(total)}</span>
                </li>
              </ul>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">Amount paid</p>
                <p className="mt-1 text-[16px] font-extrabold text-emerald-700">{ghs(booking.amountPaid)}</p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-700">Remaining balance</p>
                <p className="mt-1 text-[16px] font-extrabold text-amber-700">{ghs(outstanding)}</p>
              </div>
            </div>

            <ProgressBar
              className="mt-4"
              label="Payment progress"
              showValue
              value={(booking.amountPaid / total) * 100}
            />
          </SectionCard>
        </div>

        {/* ------------------------------- Right -------------------------------- */}
        <aside className="lg:col-span-1">
          <div className="space-y-5 lg:sticky lg:top-24">
            <Card>
              <div className="flex items-center gap-3">
                <img
                  src={provider?.avatar}
                  alt={booking.providerName}
                  className="size-14 rounded-2xl object-cover"
                />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate text-[15px] font-bold text-ink-900">
                    {booking.providerName}
                    {provider?.verified && <BadgeCheck className="size-4 text-gold-600" />}
                  </p>
                  <p className="truncate text-[12px] text-ink-500">{provider?.serviceType || 'Performer'}</p>
                  {provider && (
                    <p className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-ink-700">
                      <Star className="size-3.5 fill-gold-500 text-gold-500" />
                      {provider.rating.toFixed(1)}
                      <span className="font-medium text-ink-400">({provider.reviewCount} reviews)</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <Button to="/client/messages" variant="outline" fullWidth icon={MessageSquare}>
                  Message provider
                </Button>
                {closable && (depositOutstanding || outstanding > 0) && (
                  <Button to={`/client/checkout/${booking.id}`} fullWidth icon={CreditCard}>
                    {depositOutstanding ? `Pay deposit ${ghs(booking.depositAmount)}` : `Pay balance ${ghs(outstanding)}`}
                  </Button>
                )}
                {closable && (
                  <Button
                    variant="ghost"
                    fullWidth
                    icon={X}
                    className="text-rose-600 hover:bg-rose-50"
                    onClick={() => setCancelOpen(true)}
                  >
                    Cancel booking
                  </Button>
                )}
              </div>
            </Card>

            <InfoNote tone="amber" icon={FileText}>
              <p className="font-semibold">Cancellation terms</p>
              <p className="mt-1">
                Full refund up to 14 days before the event. Within 14 days the provider may retain up to 30% of
                the deposit. Platform fees are non-refundable once performance is delivered.
              </p>
            </InfoNote>

            <Card className="bg-cream-50">
              <p className="text-[12px] font-bold uppercase tracking-wide text-ink-500">Booking reference</p>
              <p className="mt-1 font-display text-[18px] font-extrabold text-ink-900">{booking.code}</p>
              <p className="mt-1 text-[12px] text-ink-500">
                Requested {formatDate(booking.createdAt)} · {booking.createdFrom}
              </p>
            </Card>
          </div>
        </aside>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this booking?"
        subtitle={`${booking.providerName} · ${booking.code}`}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setCancelOpen(false)}>
              Keep booking
            </Button>
            <Button
              variant="danger"
              icon={X}
              onClick={() => {
                cancelBooking(booking.id, reason)
                setCancelOpen(false)
              }}
            >
              Confirm cancellation
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Reason for cancellation" required>
            <Select value={reason} onChange={(e) => setReason(e.target.value)}>
              {CANCEL_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Additional details" hint="Optional">
            <Textarea placeholder="Let the performer know why you are cancelling…" />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
