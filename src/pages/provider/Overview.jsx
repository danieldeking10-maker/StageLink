import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  MapPin,
  Plus,
  Sparkles,
  Star,
  TrendingUp,
  UserRoundCheck,
  Video,
  X,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  DataTable,
  EmptyState,
  InfoNote,
  Modal,
  ProgressBar,
  SectionCard,
  StatCard,
  StatusPill,
  Switch,
} from '@/components/ui'
import { MiniCalendar } from '@/components/feature/MiniCalendar'
import { useApp } from '@/context/AppContext'
import { payouts, providerKpis } from '@/data/mock'
import { formatDate, ghs, ghsShort } from '@/lib/utils'

export default function ProviderOverview() {
  const {
    providerAccount,
    providerOwnerName,
    providerBookings,
    pendingRequests,
    acceptBooking,
    declineBooking,
    pushToast,
  } = useApp()

  const [availOpen, setAvailOpen] = useState(false)
  const [lastMinute, setLastMinute] = useState(providerKpis.acceptanceLastMinute)

  const bookedDates = useMemo(
    () =>
      providerBookings
        .filter((b) => b.status === 'confirmed' || b.status === 'completed')
        .map((b) => b.eventDate),
    [providerBookings],
  )

  const payoutColumns = [
    { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
    {
      key: 'payout',
      header: 'Payout',
      render: (r) => (
        <div>
          <p className="text-[13px] font-semibold text-ink-900">{r.bookingCode}</p>
          <p className="text-[11.5px] text-ink-500">{r.type}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Price',
      align: 'right',
      render: (r) => <span className="font-semibold">{ghs(r.amount)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusPill status={r.status} label={r.status === 'escrow' ? 'In Escrow' : 'Completed'} />
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (r) => (
        <div>
          <p className="text-[12.5px] text-ink-800">{r.method}</p>
          <p className="text-[11px] text-ink-400">{r.masked}</p>
        </div>
      ),
    },
  ]

  const firstName = providerOwnerName.split(' ')[0]

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-plum-800 text-gold-300">
            <UserRoundCheck className="size-5.5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[19px] font-extrabold tracking-tight">
              Welcome back, {firstName}!
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-ink-500">{providerAccount?.name}</span>
              <Badge tone="green" icon={BadgeCheck}>
                Verified Provider
              </Badge>
            </div>
          </div>
        </div>
        <Button icon={Plus} onClick={() => setAvailOpen(true)}>
          Update Availability
        </Button>
      </div>

      {/* KPI grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Earnings"
          value={ghsShort(providerKpis.totalEarnings)}
          trend={`+${providerKpis.earningsChangePct}% this month`}
          icon={Banknote}
          tone="gold"
        />
        <StatCard
          label="Active Bookings"
          value={`${providerKpis.activeBookings} Upcoming`}
          sub={`Next event: ${providerKpis.nextEvent.label}`}
          icon={CalendarDays}
          tone="plum"
        />
        <StatCard
          label="Pending Requests"
          value={`${pendingRequests.length} New`}
          sub="Action needed"
          icon={Bell}
          tone="amber"
        />
        <StatCard
          label="Rating & Reviews"
          value={`${providerKpis.rating.toFixed(2)} \u2605`}
          sub={`(${providerKpis.reviewCount} Reviews)`}
          trend="Verified Badge"
          icon={Star}
          tone="gold"
        />
      </div>

      {/* Two-column region */}
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        {/* LEFT */}
        <div className="space-y-5">
          <SectionCard
            title={`Incoming Booking Requests (${pendingRequests.length})`}
            subtitle="Review and respond to new client enquiries"
            icon={Bell}
            action={
              <Button variant="ghost" size="sm" icon={ArrowUpRight} to="/provider/requests">
                Inbox
              </Button>
            }
            bodyClassName="p-0"
          >
            {pendingRequests.length ? (
              <ul className="divide-y divide-cream-100">
                {pendingRequests.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-col gap-3 px-5 py-4 transition hover:bg-cream-50 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar src={r.clientAvatar} name={r.clientName} />
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-bold text-ink-900">{r.clientName}</p>
                        <p className="truncate text-[12px] text-ink-500">
                          {r.eventType} · {formatDate(r.eventDate)} · {r.eventTime}
                        </p>
                      </div>
                    </div>
                    <div className="min-w-0 sm:w-40">
                      <p className="truncate text-[12.5px] font-semibold text-ink-800">{r.venue}</p>
                      <p className="flex items-center gap-1 text-[11.5px] text-ink-500">
                        <MapPin className="size-3" /> {r.city}
                      </p>
                    </div>
                    <div className="sm:w-24 sm:text-right">
                      <p className="text-[13.5px] font-extrabold text-ink-900">{ghsShort(r.fee)}</p>
                      <p className="text-[11px] text-ink-400">Fee</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="success" icon={Check} onClick={() => acceptBooking(r.id)}>
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        icon={X}
                        onClick={() => declineBooking(r.id, 'Already booked')}
                      >
                        Decline
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-5">
                <EmptyState
                  icon={CheckCircle2}
                  title="No pending requests"
                  description="You're all caught up. New booking enquiries will appear here."
                />
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Recent Earnings & Payout History"
            subtitle="Settlements to your registered payout method"
            icon={Banknote}
            action={
              <Button variant="ghost" size="sm" icon={ArrowUpRight} to="/provider/earnings">
                View all
              </Button>
            }
            bodyClassName="p-0"
          >
            <DataTable columns={payoutColumns} rows={payouts} empty="No payouts yet" />
          </SectionCard>
        </div>

        {/* RIGHT */}
        <div className="space-y-5">
          <SectionCard title="My Booking Calendar" subtitle="December 2026" icon={CalendarDays}>
            <MiniCalendar
              booked={bookedDates}
              blocked={providerAccount?.availability?.blocked || []}
              initialMonth={new Date(2026, 11, 1)}
              legend
            />
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-3">
              <div>
                <p className="text-[12.5px] font-bold text-ink-800">Accepting last-minute bookings</p>
                <p className="text-[11.5px] font-semibold text-ink-500">{lastMinute ? 'YES' : 'NO'}</p>
              </div>
              <Switch checked={lastMinute} onChange={setLastMinute} />
            </div>
          </SectionCard>

          <SectionCard title="Profile Health & Statistics" icon={TrendingUp}>
            <ProgressBar label="Profile Completion" value={providerKpis.profileCompletion} showValue />
            <div className="mt-4 space-y-3">
              <div className="flex items-start justify-between gap-3 border-t border-cream-100 pt-3">
                <span className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-700">
                  <Video className="size-4 text-plum-600" /> Video &amp; Photo
                </span>
                <span className="text-right text-[12px] text-ink-600">
                  {providerKpis.videosUploaded} performance videos uploaded ·{' '}
                  {providerKpis.photosUploaded} photos
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-cream-100 pt-3">
                <span className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-700">
                  <CheckCircle2 className="size-4 text-plum-600" /> Response Rate
                </span>
                <span className="text-right text-[12px] text-ink-600">
                  {providerKpis.responseRate}% {providerKpis.responseTimeLabel}
                </span>
              </div>
            </div>
          </SectionCard>

          <InfoNote tone="gold" icon={Sparkles}>
            Add your availability for Christmas week to secure holiday bookings.
          </InfoNote>
        </div>
      </div>

      {/* Availability modal */}
      <Modal
        open={availOpen}
        onClose={() => setAvailOpen(false)}
        title="Update Availability"
        subtitle="Quickly manage how clients can book you"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setAvailOpen(false)}>
              Cancel
            </Button>
            <Button
              icon={CalendarDays}
              onClick={() => {
                setAvailOpen(false)
                pushToast({
                  title: 'Availability updated',
                  description: 'Your booking preferences were saved.',
                })
              }}
              to="/provider/calendar"
            >
              Open Full Calendar
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <InfoNote tone="plum" icon={CalendarDays}>
            Blocked dates appear unavailable to clients. Manage full date ranges from the availability
            calendar.
          </InfoNote>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-3">
            <div>
              <p className="text-[13px] font-bold text-ink-800">Accepting last-minute bookings</p>
              <p className="text-[11.5px] text-ink-500">
                Allow clients to book you within your minimum notice window.
              </p>
            </div>
            <Switch checked={lastMinute} onChange={setLastMinute} />
          </div>
        </div>
      </Modal>
    </div>
  )
}
