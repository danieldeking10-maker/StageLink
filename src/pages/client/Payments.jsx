import { useMemo, useState } from 'react'
import {
  CircleDollarSign,
  CreditCard,
  Download,
  Landmark,
  Lock,
  Plus,
  Printer,
  Receipt,
  Smartphone,
  Wallet,
} from 'lucide-react'
import {
  Button,
  DataTable,
  Field,
  Input,
  Modal,
  PageHeader,
  SectionCard,
  Select,
  StatCard,
  StatusPill,
  Tabs,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { platform, wallet } from '@/data/mock'
import { GH_NETWORKS } from '@/lib/constants'
import { formatDate, ghs, ghsShort } from '@/lib/utils'

const METHOD_DOTS = {
  mtn: '#FFCC00',
  telecel: '#E4002B',
  at: '#0072CE',
  card: '#63357a',
}

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'deposit', label: 'Deposits' },
  { value: 'balance', label: 'Balances' },
  { value: 'refund', label: 'Refunds' },
  { value: 'escrow', label: 'In Escrow' },
]

const SAVED_METHODS = [
  { id: 'pm1', kind: 'momo', label: 'MTN Mobile Money', detail: '024 ••• 4567', networkId: 'mtn', primary: true },
  { id: 'pm2', kind: 'card', label: 'Visa', detail: '•••• •••• •••• 4471', brand: 'VISA' },
  { id: 'pm3', kind: 'momo', label: 'Telecel Cash', detail: '020 ••• 1120', networkId: 'telecel' },
]

function matchFilter(tx, filter) {
  if (filter === 'all') return true
  if (filter === 'escrow') return tx.status === 'escrow'
  return tx.type.toLowerCase() === filter
}

export default function ClientPayments() {
  const { txnList, myBookings, pushToast } = useApp()
  const [filter, setFilter] = useState('all')
  const [receipt, setReceipt] = useState(null)
  const [addOpen, setAddOpen] = useState(false)
  const [newMethod, setNewMethod] = useState({ type: 'mobile', network: 'mtn', number: '' })

  const totals = useMemo(() => {
    const spent = txnList
      .filter((t) => t.type !== 'Refund')
      .reduce((s, t) => s + t.amount, 0)
    const escrow = txnList.filter((t) => t.status === 'escrow').reduce((s, t) => s + t.amount, 0)
    const refunded = txnList.filter((t) => t.type === 'Refund' || t.status === 'refunded').reduce((s, t) => s + t.amount, 0)
    return { spent, escrow, refunded }
  }, [txnList])

  const tabs = FILTERS.map((f) => ({
    ...f,
    count: txnList.filter((t) => matchFilter(t, f.value)).length,
  }))

  const rows = txnList.filter((t) => matchFilter(t, filter))

  const outstanding = myBookings.filter(
    (b) => !['completed', 'cancelled', 'declined'].includes(b.status) && b.amountPaid < b.fee + b.platformFee,
  )

  const columns = [
    { key: 'date', header: 'Date', render: (t) => <span className="whitespace-nowrap text-ink-700">{formatDate(t.date)}</span> },
    {
      key: 'ref',
      header: 'Reference',
      render: (t) => (
        <div>
          <p className="font-semibold text-ink-900">{t.ref}</p>
          <p className="text-[11px] text-ink-400">{t.bookingCode}</p>
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (t) => (
        <span className="inline-flex items-center gap-1.5 text-ink-700">
          <span className="size-2.5 rounded-full" style={{ background: METHOD_DOTS[t.methodId] || '#a79ba7' }} />
          {t.method}
        </span>
      ),
    },
    { key: 'type', header: 'Type' },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (t) => (
        <span className={t.type === 'Refund' ? 'font-bold text-sky-600' : 'font-bold text-ink-900'}>
          {t.type === 'Refund' ? '−' : ''}
          {ghsShort(t.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <StatusPill status={t.status} />,
    },
    {
      key: 'receipt',
      header: '',
      align: 'right',
      render: (t) => (
        <Button size="xs" variant="outline" icon={Receipt} onClick={() => setReceipt(t)}>
          Receipt
        </Button>
      ),
    },
  ]

  function saveMethod() {
    if (newMethod.type === 'mobile' && !/^\d{9,10}$/.test(newMethod.number.replace(/\s/g, ''))) {
      pushToast({ tone: 'red', title: 'Invalid mobile number', description: 'Enter a 10-digit Ghana mobile number.' })
      return
    }
    if (newMethod.type === 'card' && newMethod.number.replace(/\s/g, '').length < 15) {
      pushToast({ tone: 'red', title: 'Invalid card number', description: 'Enter a valid card number.' })
      return
    }
    pushToast({ tone: 'green', title: 'Payment method added', description: 'Your new method is ready to use at checkout.' })
    setAddOpen(false)
    setNewMethod({ type: 'mobile', network: 'mtn', number: '' })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Payments & Receipts"
        title="Payments & Receipts"
        description="Every deposit, balance and refund across your bookings — secured through Ghana Gateway escrow."
        breadcrumb={[{ label: 'Client Dashboard', to: '/client' }, { label: 'Payments & Receipts' }]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Spent" value={ghsShort(totals.spent)} trend="+8%" sub="last 6 months" icon={Wallet} tone="gold" />
        <StatCard label="In Escrow" value={ghsShort(totals.escrow)} sub="Held until events complete" icon={Lock} tone="plum" />
        <StatCard label="Refunded" value={ghsShort(totals.refunded)} sub="Returned to you" icon={CircleDollarSign} tone="blue" />
        <StatCard label="Wallet Balance" value={ghsShort(wallet.balance)} sub={`${ghsShort(wallet.pending)} pending`} icon={CreditCard} tone="green" />
      </div>

      {/* ----------------------------- Transactions ---------------------------- */}
      <SectionCard
        title="Transaction history"
        subtitle="Filter by type or escrow status"
        icon={Receipt}
        action={<Tabs tabs={tabs} value={filter} onChange={setFilter} />}
        bodyClassName="p-0"
      >
        <DataTable columns={columns} rows={rows} empty="No transactions match this filter." />
      </SectionCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* -------------------------- Outstanding balances --------------------- */}
        <SectionCard title="Outstanding balances" subtitle="Settle these to confirm your bookings" icon={CircleDollarSign}>
          {outstanding.length === 0 ? (
            <p className="py-4 text-center text-[13px] text-ink-500">All balances are settled. You are up to date.</p>
          ) : (
            <ul className="space-y-3">
              {outstanding.map((b) => {
                const due = b.fee + b.platformFee - b.amountPaid
                return (
                  <li
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-bold text-ink-900">{b.providerName}</p>
                      <p className="truncate text-[12px] text-ink-500">
                        {b.code} · {b.eventType} · {formatDate(b.eventDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-[10.5px] text-ink-500">Outstanding</p>
                        <p className="text-[14px] font-extrabold text-amber-700">{ghs(due)}</p>
                      </div>
                      <Button to={`/client/checkout/${b.id}`} size="sm">
                        Pay now
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </SectionCard>

        {/* --------------------------- Payment methods ------------------------- */}
        <SectionCard
          title="Payment methods"
          subtitle="Saved for faster checkout"
          icon={CreditCard}
          action={
            <Button size="sm" variant="outline" icon={Plus} onClick={() => setAddOpen(true)}>
              Add payment method
            </Button>
          }
        >
          <ul className="space-y-3">
            {SAVED_METHODS.map((m) => {
              const dot = m.kind === 'mobile' ? GH_NETWORKS.find((n) => n.id === m.networkId)?.color : '#63357a'
              return (
                <li key={m.id} className="flex items-center gap-3 rounded-2xl border border-cream-300 bg-white p-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700">
                    {m.kind === 'mobile' ? <Smartphone className="size-4.5" /> : <CreditCard className="size-4.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[13.5px] font-bold text-ink-900">
                      <span className="size-2 rounded-full" style={{ background: dot }} />
                      {m.label}
                    </p>
                    <p className="text-[12px] text-ink-500">{m.detail}</p>
                  </div>
                  {m.primary && <StatusPill status="confirmed" label="Default" />}
                </li>
              )
            })}
          </ul>
          <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-ink-400">
            <Landmark className="size-3.5" /> {platform.escrowNote}
          </p>
        </SectionCard>
      </div>

      {/* ------------------------------ Receipt modal -------------------------- */}
      <Modal
        open={!!receipt}
        onClose={() => setReceipt(null)}
        title="Payment receipt"
        subtitle={receipt ? `${receipt.ref} · ${receipt.receipt}` : ''}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" icon={Download} onClick={() => window.print()}>
              Download PDF
            </Button>
            <Button icon={Printer} onClick={() => window.print()}>
              Print receipt
            </Button>
          </div>
        }
      >
        {receipt && (
          <div className="rounded-2xl border border-cream-300 p-5">
            <div className="flex items-start justify-between border-b border-dashed border-cream-300 pb-4">
              <div>
                <p className="font-display text-[18px] font-extrabold text-plum-900">StageLink</p>
                <p className="text-[11.5px] text-ink-500">{platform.tagline}</p>
                <p className="mt-1 text-[11.5px] text-ink-400">{platform.address}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wide text-ink-400">Receipt no.</p>
                <p className="text-[13px] font-bold text-ink-900">{receipt.receipt}</p>
                <p className="mt-1 text-[11.5px] text-ink-500">{formatDate(receipt.date)}</p>
              </div>
            </div>

            <dl className="space-y-2.5 py-4 text-[13px]">
              {[
                ['Payer', receipt.payer],
                ['Payee', receipt.payee],
                ['Booking', receipt.bookingCode],
                ['Method', receipt.method],
                ['Type', receipt.type],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <dt className="text-ink-500">{k}</dt>
                  <dd className="font-semibold text-ink-900">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="flex items-center justify-between border-t border-dashed border-cream-300 py-4">
              <span className="text-[13px] font-bold text-ink-900">Total paid</span>
              <span className="font-display text-[22px] font-extrabold text-plum-900">{ghs(receipt.amount)}</span>
            </div>

            <div className="flex items-center justify-between border-t border-cream-300 pt-4">
              <StatusPill status={receipt.status} />
              <p className="flex items-center gap-1.5 text-[11px] text-ink-400">
                <Lock className="size-3" /> Secured by Ghana Gateway escrow
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* ----------------------------- Add method modal ------------------------ */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add a payment method"
        subtitle="Saved methods are tokenised and never stored on our servers."
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button icon={Plus} onClick={saveMethod}>
              Save method
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Method type" required>
            <Select
              value={newMethod.type}
              onChange={(e) => setNewMethod((m) => ({ ...m, type: e.target.value }))}
            >
              <option value="mobile">Mobile Money</option>
              <option value="card">Bank Card</option>
            </Select>
          </Field>

          {newMethod.type === 'mobile' ? (
            <>
              <Field label="Network" required>
                <Select
                  value={newMethod.network}
                  onChange={(e) => setNewMethod((m) => ({ ...m, network: e.target.value }))}
                >
                  {GH_NETWORKS.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Mobile number" required hint="🇬🇭 Ghana · 10-digit number">
                <Input
                  value={newMethod.number}
                  onChange={(e) => setNewMethod((m) => ({ ...m, number: e.target.value }))}
                  placeholder="024 000 0000"
                  inputMode="tel"
                />
              </Field>
            </>
          ) : (
            <Field label="Card details" required hint="Card number, expiry and CVV">
              <Input
                value={newMethod.number}
                onChange={(e) => setNewMethod((m) => ({ ...m, number: e.target.value }))}
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
              />
            </Field>
          )}
        </div>
      </Modal>
    </div>
  )
}
