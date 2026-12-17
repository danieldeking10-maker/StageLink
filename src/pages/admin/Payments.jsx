import { useMemo, useState } from 'react'
import {
  CreditCard,
  Banknote,
  Lock,
  RefreshCw,
  XCircle,
  Percent,
  Download,
  Receipt,
  Unlock,
  Info,
  CheckCircle2,
} from 'lucide-react'
import {
  Badge,
  Button,
  DataTable,
  InfoNote,
  Modal,
  PageHeader,
  SectionCard,
  StatCard,
  StatusPill,
} from '@/components/ui'
import { BarChart, DonutChart } from '@/components/feature/Charts'
import { useApp } from '@/context/AppContext'
import { adminBookings, platformAnalytics, transactions } from '@/data/mock'
import { formatDate, ghsShort } from '@/lib/utils'

const METHOD_COLORS = {
  mtn: '#FFCC00',
  telecel: '#E4002B',
  at: '#0072CE',
  card: '#4d2760',
  bank: '#857886',
}

const METHOD_MIX = [
  { key: 'MTN Mobile Money', value: 46 },
  { key: 'Telecel Cash', value: 20 },
  { key: 'Bank card', value: 16 },
  { key: 'AT Money', value: 12 },
  { key: 'Bank transfer', value: 6 },
]

const KPIS = {
  inEscrow: 1240000,
  completedPayouts: 7180000,
  refundsIssued: 214000,
  failedPayments: 96400,
  platformFees: 423000,
}

export default function Payments() {
  const { pushToast } = useApp()
  const [releases, setReleases] = useState(() =>
    adminBookings
      .filter((b) => b.amountPaid > 0 && b.status !== 'completed' && b.status !== 'cancelled')
      .map((b) => ({ ...b, releasing: false })),
  )
  const [confirm, setConfirm] = useState(null)

  const monthly = useMemo(
    () => platformAnalytics.monthly.map((m) => ({ label: m.month, value: m.revenue })),
    [],
  )

  function releaseFunds() {
    const target = releases.find((r) => r.id === confirm.id)
    setReleases((prev) => prev.filter((r) => r.id !== confirm.id))
    pushToast({
      tone: 'green',
      title: 'Funds released',
      description: `${ghsShort(target.amountPaid)} released to ${target.providerLabel} for ${target.code}.`,
    })
    setConfirm(null)
  }

  const columns = [
    { key: 'ref', header: 'Reference', render: (r) => <span className="font-mono text-[12px] font-semibold text-plum-800">{r.ref}</span> },
    { key: 'date', header: 'Date', render: (r) => <span className="whitespace-nowrap text-ink-600">{formatDate(r.date)}</span> },
    { key: 'bookingCode', header: 'Booking', render: (r) => <span className="font-mono text-[12px] text-ink-600">{r.bookingCode}</span> },
    { key: 'payer', header: 'Payer', render: (r) => <span className="font-medium">{r.payer}</span> },
    { key: 'payee', header: 'Payee', render: (r) => <span className="font-medium">{r.payee}</span> },
    {
      key: 'method',
      header: 'Method',
      render: (r) => (
        <span className="inline-flex items-center gap-2 text-[12.5px] text-ink-700">
          <span className="size-2.5 rounded-full ring-1 ring-black/5" style={{ background: METHOD_COLORS[r.methodId] || '#a79ba7' }} />
          {r.method}
        </span>
      ),
    },
    { key: 'type', header: 'Type', render: (r) => <Badge tone={r.type === 'Refund' ? 'blue' : r.type === 'Balance' ? 'plum' : 'gold'}>{r.type}</Badge> },
    { key: 'amount', header: 'Amount', align: 'right', render: (r) => <span className="font-semibold">{ghsShort(r.amount)}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill status={r.status} /> },
    {
      key: 'receipt',
      header: 'Receipt',
      align: 'right',
      render: (r) => (
        <Button variant="ghost" size="xs" icon={Receipt} onClick={() => pushToast({ title: 'Receipt opened', description: `${r.receipt} for ${r.ref}.` })}>
          {r.receipt}
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Finance"
        title="Payments Monitor"
        description="Oversee escrow, payouts, refunds and platform fee revenue across all Ghana Gateway transactions."
        actions={
          <Button variant="outline" size="sm" icon={Download} onClick={() => pushToast({ title: 'Settlement report', description: 'Generating the monthly settlement PDF…' })}>
            Download settlement report
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total transaction value" value={ghsShort(platformAnalytics.totals.transactionValue)} sub="Lifetime gross volume" icon={Banknote} tone="gold" />
        <StatCard label="In escrow" value={ghsShort(KPIS.inEscrow)} sub="Secured deposits held" icon={Lock} tone="plum" />
        <StatCard label="Completed payouts" value={ghsShort(KPIS.completedPayouts)} sub="Released to providers" icon={CheckCircle2} tone="green" />
        <StatCard label="Refunds issued" value={ghsShort(KPIS.refundsIssued)} sub="Across cancelled bookings" icon={RefreshCw} tone="blue" />
        <StatCard label="Failed payments" value={ghsShort(KPIS.failedPayments)} sub="48 failed attempts" icon={XCircle} tone="red" />
        <StatCard label="Platform fees earned" value={ghsShort(KPIS.platformFees)} sub={`~${((KPIS.platformFees / platformAnalytics.totals.transactionValue) * 100).toFixed(1)}% of volume`} icon={Percent} tone="amber" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Monthly transaction value" subtitle="Gross processed volume, last 6 months" icon={Banknote}>
          <BarChart data={monthly} height={200} tone="gold" formatValue={ghsShort} />
        </SectionCard>
        <SectionCard title="Payment method split" subtitle="Share of transactions by channel" icon={CreditCard}>
          <DonutChart data={METHOD_MIX} centerLabel="of transactions" centerValue={`${METHOD_MIX[0].value}%`} />
        </SectionCard>
      </div>

      <SectionCard
        title="Reconciliation ledger"
        subtitle={`${transactions.length} recent transactions from Ghana Gateway`}
        icon={Receipt}
        bodyClassName="p-0"
      >
        <DataTable columns={columns} rows={transactions} empty="No transactions." />
      </SectionCard>

      <SectionCard
        title="Pending escrow releases"
        subtitle="Deposits awaiting event completion"
        icon={Lock}
        action={
          <Button variant="link" size="sm" onClick={() => pushToast({ title: 'Escrow report', description: 'Preparing the pending release schedule.' })}>
            Release all in batch
          </Button>
        }
        bodyClassName="p-0"
      >
        {releases.length === 0 ? (
          <div className="px-5 py-8 text-center text-[13px] text-ink-500">No escrow releases pending. All deposits settled.</div>
        ) : (
          <ul className="divide-y divide-cream-100">
            {releases.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700">
                  <Lock className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-ink-900">{r.providerLabel}</p>
                  <p className="text-[12px] text-ink-500">
                    <span className="font-mono">{r.code}</span> · {r.eventType} · {formatDate(r.eventDate)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold text-ink-900">{ghsShort(r.amountPaid)}</p>
                  <p className="text-[11.5px] text-ink-500">Deposit held</p>
                </div>
                <Button variant="success" size="sm" icon={Unlock} onClick={() => setConfirm(r)}>
                  Release funds
                </Button>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <InfoNote icon={Info} tone="blue">
        <strong>Payout schedule.</strong> Provider payouts settle every Tuesday and Friday at 17:00 GMT through Ghana Gateway.
        Escrow balances are released automatically 24 hours after a booking is marked completed, or manually by an administrator.
      </InfoNote>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title="Release escrow funds"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button variant="success" size="sm" icon={Unlock} onClick={releaseFunds}>
              Release {confirm ? ghsShort(confirm.amountPaid) : ''}
            </Button>
          </div>
        }
      >
        <div className="flex items-start gap-2.5 rounded-xl border border-plum-100 bg-plum-50 px-3.5 py-3 text-[12.5px] text-plum-800">
          <Lock className="mt-0.5 size-4 shrink-0" />
          <span>
            Release <strong>{confirm ? ghsShort(confirm.amountPaid) : ''}</strong> to{' '}
            <strong>{confirm?.providerLabel}</strong> for booking <span className="font-mono">{confirm?.code}</span>? The
            funds will leave escrow and clear in the next payout run.
          </span>
        </div>
      </Modal>
    </div>
  )
}
