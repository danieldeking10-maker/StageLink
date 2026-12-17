import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  UserCheck,
  CalendarCheck,
  CheckCircle2,
  Banknote,
  Lock,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Download,
  TrendingUp,
  Star,
  ShieldAlert,
  Flag,
  Megaphone,
  UserCog,
} from 'lucide-react'
import { Avatar, Badge, Button, SectionCard, StatCard, Stars, Tabs } from '@/components/ui'
import { AreaChart, DonutChart } from '@/components/feature/Charts'
import { useApp } from '@/context/AppContext'
import {
  announcements,
  disputes,
  pendingApplications,
  platformAnalytics,
  reportedContent,
} from '@/data/mock'
import { compactNumber, ghsShort, relativeTime } from '@/lib/utils'

const ESCROW_HELD = 1240000

const METRIC_TABS = [
  { value: 'revenue', label: 'Revenue' },
  { value: 'users', label: 'Users' },
  { value: 'bookings', label: 'Bookings' },
]

export default function Overview() {
  const { pushToast } = useApp()
  const [metric, setMetric] = useState('revenue')

  const { totals, growth, monthly, categoryMix, topProviders, recentActivity } = platformAnalytics

  const chartData = useMemo(
    () => monthly.map((m) => ({ label: m.month, value: m[metric] })),
    [monthly, metric],
  )

  const categoryTotal = categoryMix.reduce((s, c) => s + c.value, 0)

  const openDisputes = disputes.filter((d) => d.status !== 'resolved').length
  const pendingReports = reportedContent.filter((r) => r.status === 'pending').length
  const scheduledAnnouncements = announcements.filter((a) => a.status === 'scheduled').length

  const actions = [
    {
      label: 'Provider applications awaiting review',
      count: pendingApplications.length,
      to: '/admin/approvals',
      icon: UserCog,
      tone: 'gold',
    },
    { label: 'Open disputes & complaints', count: openDisputes, to: '/admin/disputes', icon: ShieldAlert, tone: 'red' },
    { label: 'Reported content pending moderation', count: pendingReports, to: '/admin/reports', icon: Flag, tone: 'amber' },
    { label: 'Scheduled platform announcements', count: scheduledAnnouncements, to: '/admin/announcements', icon: Megaphone, tone: 'blue' },
  ]

  const topRated = [...topProviders].sort((a, b) => b.rating - a.rating || b.bookings - a.bookings)

  return (
    <div className="space-y-6">
      {/* KPI grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Registered Users"
          value={totals.users.toLocaleString()}
          trend={`+${growth.usersPct}%`}
          sub="vs last month"
          icon={Users}
          tone="plum"
        />
        <StatCard
          label="Approved Service Providers"
          value={totals.approvedProviders.toLocaleString()}
          trend={`+${growth.providersPct}%`}
          sub="vs last month"
          icon={UserCheck}
          tone="gold"
        />
        <StatCard
          label="Total Bookings"
          value={totals.bookings.toLocaleString()}
          trend={`+${growth.bookingsPct}%`}
          sub="vs last month"
          icon={CalendarCheck}
          tone="blue"
        />
        <StatCard
          label="Completed / Cancelled"
          value={`${compactNumber(totals.completedBookings)} / ${compactNumber(totals.cancelledBookings)}`}
          sub={`${Math.round((totals.completedBookings / totals.bookings) * 100)}% completion rate`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Transaction Value"
          value={ghsShort(totals.transactionValue)}
          trend={`+${growth.revenuePct}%`}
          sub="vs last month"
          icon={Banknote}
          tone="gold"
        />
        <StatCard
          label="Escrow Held"
          value={ghsShort(ESCROW_HELD)}
          sub="Secured deposits pending release"
          icon={Lock}
          tone="amber"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* LEFT */}
        <div className="space-y-5 lg:col-span-2">
          <SectionCard
            title="Platform trend"
            subtitle="Monthly performance across the last 6 months"
            icon={TrendingUp}
            action={<Tabs tabs={METRIC_TABS} value={metric} onChange={setMetric} />}
          >
            <AreaChart
              data={chartData}
              height={230}
              tone="plum"
              formatValue={metric === 'revenue' ? ghsShort : compactNumber}
            />
          </SectionCard>

          <SectionCard
            title="Recent platform activity"
            subtitle="Audit log of administrative and system events"
            icon={RefreshCw}
            bodyClassName="p-0"
          >
            <ul className="divide-y divide-cream-100">
              {recentActivity.map((item, i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={item.actor} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] text-ink-800">
                      <span className="font-bold">{item.actor}</span> · {item.action}
                    </p>
                    <p className="truncate text-[12px] text-ink-500">{item.target}</p>
                  </div>
                  <span className="shrink-0 text-[11.5px] text-ink-400">{relativeTime(item.at)}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        {/* RIGHT */}
        <div className="space-y-5">
          <SectionCard title="Providers by category" subtitle="Distribution of approved listings">
            <DonutChart
              data={categoryMix}
              centerLabel="total listings"
              centerValue={categoryTotal.toLocaleString()}
            />
          </SectionCard>

          <SectionCard title="Pending admin actions" subtitle="Items requiring your attention" bodyClassName="p-0">
            <ul className="divide-y divide-cream-100">
              {actions.map((a) => (
                <li key={a.label}>
                  <Link
                    to={a.to}
                    className="flex items-center gap-3 px-5 py-3 transition hover:bg-cream-50"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700">
                      <a.icon className="size-4" strokeWidth={2.2} />
                    </span>
                    <span className="min-w-0 flex-1 text-[13px] font-medium text-ink-800">{a.label}</span>
                    <Badge tone={a.tone} dot>
                      {a.count}
                    </Badge>
                    <ArrowRight className="size-4 shrink-0 text-ink-300" />
                  </Link>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard
            title="Top rated providers"
            subtitle="Highest performing entertainers"
            icon={Star}
            bodyClassName="p-0"
            action={
              <Button variant="link" size="sm" to="/admin/analytics">
                View all
              </Button>
            }
          >
            <ul className="divide-y divide-cream-100">
              {topRated.map((p, i) => (
                <li key={p.name} className="flex items-center gap-3 px-5 py-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-gold-100 text-[11px] font-extrabold text-gold-800">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-ink-900">{p.name}</p>
                    <p className="truncate text-[11.5px] text-ink-500">{p.category}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <Stars value={p.rating} size="xs" />
                    <p className="mt-0.5 text-[11px] text-ink-500">{p.bookings} bookings</p>
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-300 bg-white px-5 py-4 shadow-[var(--shadow-soft)]">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-gold-100 text-gold-700">
            <Star className="size-4" />
          </span>
          <div>
            <p className="text-[13.5px] font-bold text-ink-900">Administration console</p>
            <p className="text-[12px] text-ink-500">
              {pendingApplications.length + openDisputes + pendingReports} actionable items across the platform today.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" icon={Download} onClick={() => pushToast({ title: 'Export queued', description: 'A summary CSV is being prepared.' })}>
            Export snapshot
          </Button>
          <Button variant="secondary" size="sm" icon={ArrowUpRight} to="/admin/analytics">
            Open analytics
          </Button>
        </div>
      </div>
    </div>
  )
}
