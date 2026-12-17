import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  Clock,
  CreditCard,
  MapPin,
  MessageSquare,
  Sparkles,
  Wallet,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  ProgressBar,
  SectionCard,
  StatCard,
  StatusPill,
} from '@/components/ui'
import { ProviderCard } from '@/components/feature/ProviderCard'
import { useApp } from '@/context/AppContext'
import { getProviderById, providers, wallet } from '@/data/mock'
import { cn, formatDate, ghs, ghsShort, toISODate } from '@/lib/utils'

const OPEN_STATUSES = ['pending', 'accepted', 'confirmed']

function daysUntil(iso) {
  const today = new Date(toISODate(new Date()))
  const target = new Date(iso)
  return Math.round((target - today) / 86400000)
}

export default function ClientOverview() {
  const { client, myBookings } = useApp()

  const todayIso = toISODate(new Date())

  const upcoming = myBookings
    .filter((b) => OPEN_STATUSES.includes(b.status))
    .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))
  const next = upcoming.find((b) => b.eventDate >= todayIso) || upcoming[0]

  const pendingDeposits = myBookings.filter(
    (b) => ['pending', 'accepted'].includes(b.status) && b.amountPaid < b.fee + b.platformFee,
  ).length

  const spentThisYear = myBookings
    .filter((b) => b.eventDate.startsWith('2026'))
    .reduce((sum, b) => sum + b.amountPaid, 0)

  const recent = myBookings.slice(0, 3)
  const recommended = providers.filter((p) => p.status === 'approved').slice(0, 4)

  const firstName = client.name.split(' ')[0]

  return (
    <div className="space-y-6">
      {/* ------------------------------ Welcome hero ------------------------------ */}
      <section className="relative overflow-hidden rounded-3xl brand-gradient p-6 text-white shadow-[var(--shadow-lift)] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-300/90">
              Client Dashboard
            </p>
            <h1 className="mt-1 font-display text-[26px] font-extrabold tracking-tight sm:text-[32px]">
              Akwaaba, <span className="gold-text">{firstName}</span>
            </h1>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-plum-100/80">
              Track your bookings, settle deposits securely through escrow and discover Ghana&apos;s finest
              performers for your next celebration.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-2xl border border-gold-400/30 bg-white/10 px-4 py-2.5 backdrop-blur">
                <Wallet className="size-4 text-gold-300" />
                <span className="text-[11.5px] font-semibold text-plum-100/80">Wallet Balance</span>
                <span className="text-[15px] font-extrabold text-white">{ghs(wallet.balance)}</span>
              </span>
              <Badge tone="dark" icon={Sparkles}>
                {wallet.pending > 0 ? `${ghsShort(wallet.pending)} pending` : 'All settled'}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 lg:flex-col">
            <Button to="/client/explore" icon={Sparkles}>
              Explore Talent
            </Button>
            <Button to="/client/bookings" variant="secondary" icon={CalendarDays}>
              My Bookings
            </Button>
            <Button to="/client/payments" variant="outline" icon={CreditCard}>
              Payments &amp; Receipts
            </Button>
          </div>
        </div>
      </section>

      {/* --------------------------------- Stats --------------------------------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Upcoming Bookings" value={upcoming.length} sub="Confirmed & pending" icon={CalendarDays} tone="gold" />
        <StatCard label="Pending Deposits" value={pendingDeposits} sub="Awaiting payment" icon={CreditCard} tone="amber" />
        <StatCard label="Total Spent this year" value={ghsShort(spentThisYear)} trend="+12%" sub="across 2026" icon={Wallet} tone="plum" />
        <StatCard label="Wallet Balance" value={ghsShort(wallet.balance)} sub={`${ghsShort(wallet.pending)} pending clearance`} icon={Sparkles} tone="green" />
      </div>

      {/* --------------------------- Next event + progress ------------------------ */}
      {next && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-gold-600">
                  Your next event
                </p>
                <h2 className="mt-1 font-display text-[19px] font-extrabold tracking-tight">
                  {next.eventType}
                </h2>
              </div>
              <StatusPill status={next.status} label={next.statusLabel} />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-cream-300 bg-cream-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">Date &amp; time</p>
                <p className="mt-1 text-[13.5px] font-bold text-ink-900">{formatDate(next.eventDate)}</p>
                <p className="text-[12px] text-ink-500">{next.eventTime}</p>
              </div>
              <div className="rounded-2xl border border-cream-300 bg-cream-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">Venue</p>
                <p className="mt-1 flex items-center gap-1 text-[13.5px] font-bold text-ink-900">
                  <MapPin className="size-3.5 text-plum-600" />
                  {next.city}
                </p>
                <p className="text-[12px] text-ink-500">{next.venue}</p>
              </div>
              <div className="rounded-2xl border border-cream-300 bg-cream-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">Countdown</p>
                <p className="mt-1 text-[13.5px] font-bold text-ink-900">
                  {(() => {
                    const d = daysUntil(next.eventDate)
                    if (d > 1) return `${d} days to go`
                    if (d === 1) return 'Tomorrow'
                    if (d === 0) return 'Today'
                    return 'In progress'
                  })()}
                </p>
                <p className="text-[12px] text-ink-500">Gates open {next.eventTime}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-plum-100 bg-plum-50 p-4">
              <div className="flex items-center gap-3">
                <img
                  src={getProviderById(next.providerId)?.avatar}
                  alt={next.providerName}
                  className="size-11 rounded-full object-cover ring-2 ring-white"
                />
                <div>
                  <p className="text-[14px] font-bold text-ink-900">{next.providerName}</p>
                  <p className="text-[12px] text-ink-500">{next.serviceName}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-ink-500">Total fee</p>
                <p className="text-[15px] font-extrabold text-ink-900">{ghs(next.fee + next.platformFee)}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {next.amountPaid < next.depositAmount + next.platformFee ? (
                <Button to={`/client/checkout/${next.id}`} icon={CreditCard}>
                  Pay Deposit {ghsShort(next.depositAmount)}
                </Button>
              ) : (
                <Button to={`/client/checkout/${next.id}`} variant="secondary" icon={CreditCard}>
                  Pay Balance
                </Button>
              )}
              <Button to={`/client/bookings/${next.id}`} variant="outline" icon={ArrowRight}>
                View Booking
              </Button>
              <Button to="/client/messages" variant="ghost" icon={MessageSquare}>
                Message Performer
              </Button>
            </div>
          </Card>

          <SectionCard title="Booking progress" subtitle={next.code} icon={Clock}>
            <ol className="relative space-y-4">
              {next.timeline.map((step, i) => {
                const last = i === next.timeline.length - 1
                return (
                  <li key={step.label} className="relative flex gap-3">
                    {!last && (
                      <span
                        className={cn(
                          'absolute left-[11px] top-6 h-full w-px',
                          step.done ? 'bg-gold-400' : 'bg-cream-300',
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        'z-10 grid size-6 shrink-0 place-items-center rounded-full border',
                        step.done
                          ? 'border-gold-500 bg-gold-500 text-plum-950'
                          : 'border-cream-300 bg-white text-ink-300',
                      )}
                    >
                      {step.done ? <CircleCheck className="size-3.5" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-current" />}
                    </span>
                    <div className="min-w-0 pb-1">
                      <p className={cn('text-[13px] font-semibold', step.done ? 'text-ink-900' : 'text-ink-500')}>
                        {step.label}
                      </p>
                      <p className="text-[11.5px] text-ink-400">{step.at}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
            <div className="mt-4 border-t border-cream-200 pt-4">
              <ProgressBar
                label="Payment progress"
                showValue
                value={(next.amountPaid / (next.fee + next.platformFee)) * 100}
              />
            </div>
          </SectionCard>
        </div>
      )}

      {/* ------------------------------ Recent bookings --------------------------- */}
      <SectionCard
        title="Recent bookings"
        subtitle="Your latest requests and confirmed events"
        icon={CalendarDays}
        action={
          <Button to="/client/bookings" variant="ghost" size="sm" icon={ArrowRight}>
            View all
          </Button>
        }
        bodyClassName="p-0"
      >
        <ul className="divide-y divide-cream-100">
          {recent.map((b) => (
            <li key={b.id}>
              <Link
                to={`/client/bookings/${b.id}`}
                className="flex flex-wrap items-center gap-3 px-5 py-3.5 transition hover:bg-cream-50"
              >
                <img
                  src={getProviderById(b.providerId)?.avatar}
                  alt={b.providerName}
                  className="size-11 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold text-ink-900">{b.providerName}</p>
                  <p className="truncate text-[12px] text-ink-500">
                    {b.serviceName} · {b.eventType}
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-[12px] font-semibold text-ink-800">{formatDate(b.eventDate)}</p>
                  <p className="text-[11.5px] text-ink-400">{b.code}</p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-extrabold text-ink-900">{ghsShort(b.fee + b.platformFee)}</p>
                </div>
                <StatusPill status={b.status} label={b.statusLabel} className="shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </SectionCard>

      {/* --------------------------- Recommended for you -------------------------- */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[18px] font-extrabold tracking-tight">Recommended for you</h2>
            <p className="mt-0.5 text-[13px] text-ink-500">
              Top-rated verified performers across Ghana, hand-picked for your events.
            </p>
          </div>
          <Button to="/client/explore" variant="outline" size="sm" icon={ArrowRight}>
            Browse all talent
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {recommended.map((p) => (
            <ProviderCard key={p.id} provider={p} />
          ))}
        </div>
      </section>
    </div>
  )
}
