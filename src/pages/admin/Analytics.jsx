import { useMemo, useState } from 'react'
import {
  Users,
  UserCheck,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Banknote,
  PieChart,
  AlertTriangle,
  Download,
  FileText,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Star,
  Database,
} from 'lucide-react'
import {
  Button,
  DataTable,
  Field,
  Input,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
  Stars,
  Tabs,
} from '@/components/ui'
import { AreaChart, BarChart, DonutChart } from '@/components/feature/Charts'
import { useApp } from '@/context/AppContext'
import { platformAnalytics } from '@/data/mock'
import { cn, compactNumber, ghsShort } from '@/lib/utils'

const PERIODS = [
  { value: '30d', label: 'Last 30 days' },
  { value: 'quarter', label: 'This quarter' },
  { value: 'year', label: 'This year' },
  { value: 'custom', label: 'Custom' },
]

export default function Analytics() {
  const { pushToast } = useApp()
  const { totals, monthly, categoryMix, topProviders } = platformAnalytics
  const [period, setPeriod] = useState('year')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const revenueSeries = useMemo(() => monthly.map((m) => ({ label: m.month, value: m.revenue })), [monthly])
  const bookingsSeries = useMemo(() => monthly.map((m) => ({ label: m.month, value: m.bookings })), [monthly])
  const usersSeries = useMemo(() => monthly.map((m) => ({ label: m.month, value: m.users })), [monthly])

  const categoryTotal = categoryMix.reduce((s, c) => s + c.value, 0)
  const ranked = [...categoryMix].sort((a, b) => b.value - a.value)

  const rows = useMemo(
    () =>
      monthly.map((m, i) => {
        const prev = monthly[i - 1]
        const growth = prev ? ((m.revenue - prev.revenue) / prev.revenue) * 100 : null
        return { ...m, growth }
      }),
    [monthly],
  )

  const providerColumns = [
    { key: 'name', header: 'Provider', render: (r) => <span className="font-semibold text-ink-900">{r.name}</span> },
    { key: 'category', header: 'Category', render: (r) => <span className="text-ink-600">{r.category}</span> },
    { key: 'rating', header: 'Rating', render: (r) => <Stars value={r.rating} showValue /> },
    { key: 'bookings', header: 'Bookings', align: 'right', render: (r) => <span className="font-semibold">{r.bookings}</span> },
    { key: 'volume', header: 'Volume', align: 'right', render: (r) => <span className="font-semibold">{ghsShort(r.volume)}</span> },
    {
      key: 'rank',
      header: 'Tier',
      align: 'right',
      render: (r) => (
        <span className={cn('inline-flex items-center gap-1 text-[12px] font-bold', r.rating >= 4.9 ? 'text-emerald-600' : 'text-ink-500')}>
          {r.rating >= 4.9 ? <TrendingUp className="size-3.5" /> : <Star className="size-3.5" />}
          {r.rating >= 4.9 ? 'Elite' : 'Standard'}
        </span>
      ),
    },
  ]

  const activityColumns = [
    { key: 'month', header: 'Month', render: (r) => <span className="font-semibold text-ink-900">{r.month}</span> },
    { key: 'users', header: 'New users', align: 'right', render: (r) => <span className="text-ink-700">{r.users.toLocaleString()}</span> },
    { key: 'providers', header: 'Providers', align: 'right', render: (r) => <span className="text-ink-700">{r.providers.toLocaleString()}</span> },
    { key: 'bookings', header: 'Bookings', align: 'right', render: (r) => <span className="text-ink-700">{r.bookings}</span> },
    { key: 'revenue', header: 'Revenue', align: 'right', render: (r) => <span className="font-semibold">{ghsShort(r.revenue)}</span> },
    {
      key: 'growth',
      header: 'Growth',
      align: 'right',
      render: (r) =>
        r.growth == null ? (
          <span className="text-ink-400">—</span>
        ) : (
          <span className={cn('inline-flex items-center gap-1 font-bold', r.growth >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
            {r.growth >= 0 ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
            {r.growth >= 0 ? '+' : ''}
            {r.growth.toFixed(1)}%
          </span>
        ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Insights"
        title="Platform Reports & Analytics"
        description="Performance across users, providers, bookings and revenue for the StageLink marketplace."
        actions={
          <>
            <Button variant="outline" size="sm" icon={FileText} onClick={() => pushToast({ title: 'PDF report', description: 'Generating the platform performance report…' })}>
              Export PDF report
            </Button>
            <Button variant="outline" size="sm" icon={Download} onClick={() => pushToast({ title: 'CSV export', description: 'Preparing analytics CSV download.' })}>
              Export CSV
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <Tabs tabs={PERIODS} value={period} onChange={setPeriod} />
        {period === 'custom' && (
          <div className="flex flex-wrap items-end gap-3">
            <Field label="From">
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </Field>
            <Field label="To">
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </Field>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered users" value={totals.users.toLocaleString()} trend={`+${platformAnalytics.growth.usersPct}%`} icon={Users} tone="plum" />
        <StatCard label="Approved providers" value={totals.approvedProviders.toLocaleString()} trend={`+${platformAnalytics.growth.providersPct}%`} icon={UserCheck} tone="gold" />
        <StatCard label="Total bookings" value={totals.bookings.toLocaleString()} trend={`+${platformAnalytics.growth.bookingsPct}%`} icon={CalendarCheck} tone="blue" />
        <StatCard label="Completed bookings" value={compactNumber(totals.completedBookings)} sub={`${Math.round((totals.completedBookings / totals.bookings) * 100)}% of all bookings`} icon={CheckCircle2} tone="green" />
        <StatCard label="Cancelled bookings" value={compactNumber(totals.cancelledBookings)} sub="Refund terms applied" icon={XCircle} tone="red" />
        <StatCard label="Transaction value" value={ghsShort(totals.transactionValue)} trend={`+${platformAnalytics.growth.revenuePct}%`} icon={Banknote} tone="gold" />
        <StatCard label="Avg. booking value" value={ghsShort(totals.avgBookingValue)} sub="Per completed booking" icon={PieChart} tone="plum" />
        <StatCard label="Dispute rate" value={`${totals.disputeRate}%`} sub="Of all bookings" icon={AlertTriangle} tone="amber" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Monthly revenue" subtitle="Gross transaction value" icon={Banknote}>
          <AreaChart data={revenueSeries} height={200} tone="plum" formatValue={ghsShort} />
        </SectionCard>
        <SectionCard title="Monthly bookings" subtitle="Bookings created per month" icon={BarChart3}>
          <BarChart data={bookingsSeries} height={200} tone="plum" formatValue={compactNumber} />
        </SectionCard>
        <SectionCard title="New user registrations" subtitle="Cumulative registered users" icon={Users}>
          <BarChart data={usersSeries} height={200} tone="gold" formatValue={compactNumber} />
        </SectionCard>
        <SectionCard title="Category mix" subtitle="Listings by entertainment category">
          <DonutChart data={categoryMix} centerLabel="total listings" centerValue={compactNumber(categoryTotal)} />
        </SectionCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <SectionCard title="Highly rated providers" subtitle="Top performers by rating and volume" icon={Star} className="lg:col-span-3" bodyClassName="p-0">
          <DataTable columns={providerColumns} rows={topProviders} empty="No providers." />
        </SectionCard>

        <SectionCard title="Popular categories" subtitle="Share of total listings" icon={Database} className="lg:col-span-2">
          <ul className="space-y-4">
            {ranked.map((c, i) => (
              <li key={c.key}>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-cream-200 text-[11px] font-extrabold text-ink-700">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink-800">{c.key}</span>
                  <span className="text-[12px] font-bold text-ink-900">{c.value}</span>
                </div>
                <ProgressBar value={(c.value / categoryTotal) * 100} tone={i % 2 === 0 ? 'plum' : 'gold'} showValue />
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <SectionCard
        title="Monthly & yearly platform activity"
        subtitle="Month-on-month performance with revenue growth"
        icon={TrendingUp}
        bodyClassName="p-0"
      >
        <DataTable columns={activityColumns} rows={rows} empty="No activity data." />
      </SectionCard>
    </div>
  )
}
