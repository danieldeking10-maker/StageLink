import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Banknote,
  Building2,
  Download,
  Landmark,
  Lock,
  Percent,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import {
  Badge,
  Button,
  DataTable,
  Field,
  InfoNote,
  Input,
  Modal,
  ProgressBar,
  SectionCard,
  Select,
  StatCard,
  StatusPill,
  Tabs,
} from '@/components/ui'
import { AreaChart, BarChart } from '@/components/feature/Charts'
import { useApp } from '@/context/AppContext'
import { earningsSeries, payouts, providerKpis } from '@/data/mock'
import { formatDate, ghs, ghsShort } from '@/lib/utils'

const SERVICE_BREAKDOWN = [
  { name: 'Premium Gala Package', amount: 9800 },
  { name: 'Standard Function Set', amount: 6500 },
  { name: 'Corporate bookings & add-ons', amount: 2100 },
]

const PAYOUT_METHODS = [
  { id: 'mtn', label: 'MTN Mobile Money', short: 'MTN MoMo', masked: '(0244******)', icon: Wallet, default: true },
  { id: 'telecel', label: 'Telecel Cash', short: 'Telecel', masked: '(0202******)', icon: Wallet, default: false },
  { id: 'bank', label: 'GCB Bank', short: 'Bank transfer', masked: '****4471', icon: Landmark, default: false },
]

export default function ProviderEarnings() {
  const { pushToast } = useApp()
  const [metric, setMetric] = useState('earnings')
  const [methodOpen, setMethodOpen] = useState(false)
  const [defaultMethod, setDefaultMethod] = useState('mtn')

  const escrow = useMemo(
    () => payouts.filter((p) => p.status === 'escrow').reduce((s, p) => s + p.amount, 0),
    [],
  )
  const available = useMemo(
    () => payouts.filter((p) => p.status === 'completed').reduce((s, p) => s + p.amount, 0),
    [],
  )
  const commissionPaid = Math.round(providerKpis.totalEarnings * 0.1)

  const totalBreakdown = SERVICE_BREAKDOWN.reduce((s, r) => s + r.amount, 0)

  const areaData = useMemo(() => {
    if (metric === 'bookings') return earningsSeries.map((s) => ({ label: s.month, value: s.bookings }))
    return earningsSeries.map((s) => ({ label: s.month, value: s.earnings }))
  }, [metric])

  const barData = useMemo(() => earningsSeries.map((s) => ({ label: s.month, value: s.bookings })), [])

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
      header: 'Amount',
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

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Earnings"
          value={ghsShort(providerKpis.totalEarnings)}
          trend={`+${providerKpis.earningsChangePct}% this month`}
          icon={Banknote}
          tone="gold"
        />
        <StatCard label="Available for Payout" value={ghsShort(available)} sub="Cleared for transfer" icon={Wallet} tone="green" />
        <StatCard label="In Escrow" value={ghsShort(escrow)} sub="Released after event" icon={Lock} tone="plum" />
        <StatCard label="Commission Paid" value={ghsShort(commissionPaid)} sub="10% to StageLink" icon={Percent} tone="blue" />
      </div>

      {/* Trend chart */}
      <SectionCard
        title="Earnings Trend"
        subtitle="Last 6 months"
        icon={TrendingUp}
        action={<Tabs tabs={[{ value: 'earnings', label: 'Earnings' }, { value: 'bookings', label: 'Bookings' }]} value={metric} onChange={setMetric} />}
      >
        <AreaChart
          data={areaData}
          tone={metric === 'earnings' ? 'plum' : 'gold'}
          formatValue={(v) => (metric === 'earnings' ? ghsShort(v) : `${v} bookings`)}
        />
      </SectionCard>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Bookings bar chart */}
        <SectionCard title="Monthly Bookings" subtitle="Confirmed gigs per month" icon={TrendingUp}>
          <BarChart data={barData} tone="gold" formatValue={(v) => `${v} bookings`} />
        </SectionCard>

        {/* Earnings by service */}
        <SectionCard title="Earnings by Service" subtitle="Where your income comes from" icon={Banknote}>
          <div className="space-y-4">
            {SERVICE_BREAKDOWN.map((row, i) => (
              <div key={row.name}>
                <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                  <span className="font-semibold text-ink-700">{row.name}</span>
                  <span className="font-bold text-ink-900">{ghsShort(row.amount)}</span>
                </div>
                <ProgressBar value={(row.amount / totalBreakdown) * 100} tone={i === 0 ? 'gold' : 'plum'} />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Payout schedule note */}
      <InfoNote tone="blue" icon={BadgeCheck}>
        <strong>Payout schedule:</strong> funds clear to your default method within 24 hours of each event once the
        client releases escrow. Deposits are held until 48 hours before the event.
      </InfoNote>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
        {/* Payout method */}
        <SectionCard
          title="Payout Method"
          subtitle="Where your money is sent"
          icon={Wallet}
          action={
            <Button variant="ghost" size="sm" onClick={() => setMethodOpen(true)}>
              Change
            </Button>
          }
          bodyClassName="p-3"
        >
          <ul className="space-y-2">
            {PAYOUT_METHODS.map((m) => {
              const Icon = m.icon
              const isDefault = defaultMethod === m.id
              return (
                <li
                  key={m.id}
                  className="flex items-center gap-3 rounded-xl border border-cream-200 px-3.5 py-3"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-cream-100 text-plum-700">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold text-ink-900">{m.label}</p>
                    <p className="text-[11.5px] text-ink-500">{m.masked}</p>
                  </div>
                  {isDefault && <Badge tone="green" icon={BadgeCheck}>Default</Badge>}
                </li>
              )
            })}
          </ul>
        </SectionCard>

        {/* Payouts table */}
        <SectionCard
          title="Payout History"
          subtitle="Recent settlements"
          icon={Banknote}
          action={
            <Button
              variant="outline"
              size="sm"
              icon={Download}
              onClick={() =>
                pushToast({
                  title: 'Payout statement generated',
                  description: 'Your statement PDF has been emailed to hello@highlifekings.com.',
                })
              }
            >
              Payout statement
            </Button>
          }
          bodyClassName="p-0"
        >
          <DataTable columns={payoutColumns} rows={payouts} empty="No payouts yet" />
        </SectionCard>
      </div>

      {/* Change payout method modal */}
      <Modal
        open={methodOpen}
        onClose={() => setMethodOpen(false)}
        title="Change payout method"
        subtitle="Choose the account that receives your settlements"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setMethodOpen(false)}>
              Cancel
            </Button>
            <Button
              icon={Building2}
              onClick={() => {
                setMethodOpen(false)
                const m = PAYOUT_METHODS.find((x) => x.id === defaultMethod)
                pushToast({ title: 'Payout method updated', description: `Default set to ${m?.label}.` })
              }}
            >
              Save payout method
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Select default method">
            <Select value={defaultMethod} onChange={(e) => setDefaultMethod(e.target.value)}>
              {PAYOUT_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Account number">
            <Input placeholder="e.g. 024 400 0000 or GCB ****4471" defaultValue={PAYOUT_METHODS.find((x) => x.id === defaultMethod)?.masked} />
          </Field>
          <InfoNote tone="plum" icon={Lock}>
            Payout account changes are verified by StageLink within 24 hours before they take effect.
          </InfoNote>
        </div>
      </Modal>
    </div>
  )
}
