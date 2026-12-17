import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  CalendarDays,
  CircleCheck,
  CreditCard,
  Info,
  Landmark,
  Lock,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import {
  Button,
  Card,
  Field,
  InfoNote,
  Input,
  PageHeader,
  RadioCard,
  Select,
  StatusPill,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { providers } from '@/data/mock'
import { CARD_BRANDS, GH_NETWORKS } from '@/lib/constants'
import { cn, formatDate, ghs } from '@/lib/utils'

const STEPS = ['Review', 'Payment', 'Confirmation']

function MethodChip({ color, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-2 py-0.5 text-[10.5px] font-semibold text-ink-700">
      {color && <span className="size-2 rounded-full" style={{ background: color }} />}
      {children}
    </span>
  )
}

export default function Checkout() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { myBookings, payDeposit, pushToast } = useApp()

  const activeBookings = useMemo(
    () => myBookings.filter((b) => !['completed', 'cancelled', 'declined'].includes(b.status)),
    [myBookings],
  )

  const booking =
    activeBookings.find((b) => b.id === id) ||
    myBookings.find((b) => b.id === 'b1') ||
    myBookings[0]

  const [method, setMethod] = useState('mobile')
  const [network, setNetwork] = useState('mtn')
  const [momo, setMomo] = useState('')
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' })
  const [errors, setErrors] = useState({})

  if (!booking) {
    return (
      <Card>
        <p className="py-8 text-center text-[13px] text-ink-500">No booking is available to pay for.</p>
      </Card>
    )
  }

  const performer = providers.find((p) => p.id === booking.providerId)
  const depositDue = booking.depositAmount
  const platformFee = booking.platformFee
  const totalDue = depositDue + platformFee

  const summaryRows = [
    { label: 'Performer', value: booking.providerName },
    { label: 'Event Date', value: formatDate(booking.eventDate) },
    { label: 'Base Fee', value: ghs(booking.fee) },
    { label: `Deposit Due (${booking.depositPct}%)`, value: ghs(depositDue) },
    { label: 'Platform Service Fee', value: ghs(platformFee) },
  ]

  function statusMeta(b) {
    if (b.status === 'confirmed') return { status: 'confirmed', label: 'CONFIRMED · DEPOSIT PAID' }
    if (b.status === 'pending') return { status: 'pending', label: 'AWAITING PROVIDER' }
    return { status: 'accepted', label: 'BOOKING ACCEPTED · DEPOSIT DUE' }
  }

  function validate() {
    const next = {}
    if (method === 'mobile') {
      const digits = momo.replace(/\s/g, '')
      if (!/^\d{9,10}$/.test(digits)) next.momo = 'Enter a valid Ghana mobile number.'
    } else {
      if (card.number.replace(/\s/g, '').length < 15) next.number = 'Enter a valid card number.'
      if (!/^\d{2}\s?\/\s?\d{2}$/.test(card.expiry.trim())) next.expiry = 'Use MM/YY format.'
      if (!/^\d{3,4}$/.test(card.cvv.trim())) next.cvv = 'Enter the CVV.'
      if (card.name.trim().length < 3) next.name = 'Enter the name on the card.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handlePay() {
    if (!validate()) {
      pushToast({ tone: 'red', title: 'Check your payment details', description: 'Please correct the highlighted fields.' })
      return
    }
    const networkLabel = GH_NETWORKS.find((n) => n.id === network)?.label || 'MTN Mobile Money'
    const chosenMethod = method === 'mobile' ? networkLabel : `Card •••• ${card.number.replace(/\s/g, '').slice(-4)}`
    const chosenId = method === 'mobile' ? network : 'card'

    payDeposit(booking.id, { method: chosenMethod, methodId: chosenId, amount: totalDue, type: 'Deposit' })
    pushToast({
      tone: 'green',
      title: 'Deposit secured in escrow',
      description: `${booking.code} is now confirmed. A receipt has been sent to your email.`,
    })
    navigate('/client/bookings')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Secure Checkout"
        title="Secure Booking Payment & Checkout"
        description="Deposit payments are held safely in escrow and released to your performer after a successful event."
        breadcrumb={[
          { label: 'Client Dashboard', to: '/client' },
          { label: 'My Bookings', to: '/client/bookings' },
          { label: 'Deposit Payment' },
        ]}
      />

      {/* --------------------------- 3-step progress --------------------------- */}
      <Card className="animate-fade">
        <ol className="flex items-center">
          {STEPS.map((step, i) => {
            const done = i === 0
            const active = i === 1
            const last = i === STEPS.length - 1
            return (
              <li key={step} className={cn('flex items-center', !last && 'flex-1')}>
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      'grid size-8 shrink-0 place-items-center rounded-full text-[12.5px] font-bold',
                      done && 'bg-emerald-500 text-white',
                      active && 'bg-gradient-to-b from-gold-400 to-gold-600 text-plum-950 shadow-[var(--shadow-gold)]',
                      !done && !active && 'border border-cream-300 bg-white text-ink-400',
                    )}
                  >
                    {done ? <CircleCheck className="size-4" strokeWidth={2.8} /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      'text-[13px] font-semibold',
                      active ? 'text-plum-800' : done ? 'text-ink-800' : 'text-ink-400',
                    )}
                  >
                    {step}
                  </span>
                </div>
                {!last && (
                  <span className={cn('mx-3 h-0.5 flex-1 rounded-full', done ? 'bg-emerald-400' : 'bg-cream-300')} />
                )}
              </li>
            )
          })}
        </ol>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* ---------------------------- Left column ---------------------------- */}
        <div className="space-y-4 lg:col-span-3">
          <h2 className="font-display text-[18px] font-extrabold tracking-tight">
            My Booking Requests &amp; Status
          </h2>

          {activeBookings.map((b) => {
            const isCurrent = b.id === booking.id
            const meta = statusMeta(b)
            return (
              <div
                key={b.id}
                className={cn(
                  'rounded-2xl border bg-white p-4 shadow-[var(--shadow-soft)] transition',
                  isCurrent ? 'border-gold-500 ring-1 ring-gold-500' : 'border-cream-300',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusPill status={meta.status} label={meta.label} />
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-gold-700">
                      <Lock className="size-3" /> Currently paying
                    </span>
                  )}
                </div>

                <p className="mt-3 text-[15px] font-bold text-ink-900">
                  {b.providerName} <span className="text-ink-400">·</span> {b.serviceName}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2 text-[12.5px] text-ink-600 sm:grid-cols-2">
                  <p className="flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 text-plum-600" />
                    {b.eventType} · {formatDate(b.eventDate)} {b.eventTime}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-plum-600" />
                    {b.venue}, {b.city}
                  </p>
                  <p className="text-ink-600">
                    <span className="font-semibold text-ink-700">Booking ID:</span> {b.code}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-cream-200 pt-3 text-[12.5px]">
                  <p className="text-ink-600">
                    Total Fee:{' '}
                    <span className="font-bold text-ink-900">{ghs(b.fee + b.platformFee)}</span>
                  </p>
                  <p className="text-ink-600">
                    Deposit Required:{' '}
                    <span className="font-bold text-gold-700">{ghs(b.depositAmount + b.platformFee)}</span>
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={isCurrent ? 'primary' : 'outline'}
                    icon={CreditCard}
                    onClick={() => navigate(`/client/checkout/${b.id}`)}
                  >
                    Pay Deposit Now
                  </Button>
                  <Button to="/client/messages" size="sm" variant="ghost" icon={MessageSquare}>
                    Message Performer
                  </Button>
                </div>
              </div>
            )
          })}
        </div>

        {/* ---------------------------- Right column --------------------------- */}
        <div className="lg:col-span-2">
          <div className="space-y-4 lg:sticky lg:top-24">
            <Card padded={false} className="overflow-hidden">
              <div className="flex items-start gap-3 border-b border-cream-200 bg-cream-50 px-5 py-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-800 text-gold-200">
                  <Lock className="size-4" />
                </span>
                <div>
                  <h3 className="text-[15px] font-bold">Complete Deposit Payment</h3>
                  <p className="mt-0.5 text-[12px] text-ink-500">
                    Escrow-Protected Payment via Ghana Gateway (Paystack/Flutterwave)
                  </p>
                </div>
              </div>

              {/* Summary table */}
              <div className="border-b border-cream-200 p-5">
                <div className="overflow-hidden rounded-xl border border-cream-300">
                  <ul className="divide-y divide-cream-100">
                    {summaryRows.map((row) => (
                      <li key={row.label} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[12.5px]">
                        <span className="text-ink-500">{row.label}</span>
                        <span className="text-right font-semibold text-ink-900">{row.value}</span>
                      </li>
                    ))}
                    <li className="flex items-center justify-between gap-3 bg-gradient-to-r from-gold-100 to-gold-50 px-3.5 py-3">
                      <span className="text-[13px] font-bold text-gold-900">Total Due Now</span>
                      <span className="text-[16px] font-extrabold text-gold-900">{ghs(totalDue)}</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Payment method */}
              <div className="space-y-4 p-5">
                <p className="text-[12px] font-bold uppercase tracking-wide text-ink-500">Payment method</p>

                <RadioCard
                  checked={method === 'mobile'}
                  onChange={() => setMethod('mobile')}
                  title="Mobile Money"
                  icon={Smartphone}
                  badges={
                    <>
                      <MethodChip color="#FFCC00">MTN MoMo</MethodChip>
                      <MethodChip color="#E4002B">Telecel Cash</MethodChip>
                      <MethodChip color="#0072CE">AT Money</MethodChip>
                    </>
                  }
                />

                {method === 'mobile' && (
                  <div className="space-y-3 rounded-xl border border-cream-200 bg-cream-50 p-3.5">
                    <Field label="Network">
                      <Select value={network} onChange={(e) => setNetwork(e.target.value)}>
                        {GH_NETWORKS.map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field
                      label="Mobile number"
                      required
                      error={errors.momo}
                      hint="🇬🇭 Ghana · enter your 10-digit number, e.g. 024 000 0000"
                    >
                      <Input
                        value={momo}
                        onChange={(e) => setMomo(e.target.value)}
                        inputMode="tel"
                        placeholder="024 000 0000"
                        invalid={!!errors.momo}
                      />
                    </Field>
                    <InfoNote tone="blue" icon={Info}>
                      A secure PIN prompt will be sent to your phone by your network. Approve the prompt to
                      complete the escrow deposit — never share your PIN with anyone.
                    </InfoNote>
                  </div>
                )}

                <RadioCard
                  checked={method === 'card'}
                  onChange={() => setMethod('card')}
                  title="Bank Card"
                  icon={CreditCard}
                  badges={CARD_BRANDS.map((c) => <MethodChip key={c}>{c}</MethodChip>)}
                />

                {method === 'card' && (
                  <div className="space-y-3 rounded-xl border border-cream-200 bg-cream-50 p-3.5">
                    <Field label="Card number" required error={errors.number}>
                      <Input
                        value={card.number}
                        onChange={(e) => setCard((c) => ({ ...c, number: e.target.value }))}
                        placeholder="4242 4242 4242 4242"
                        invalid={!!errors.number}
                      />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Expiry" required error={errors.expiry}>
                        <Input
                          value={card.expiry}
                          onChange={(e) => setCard((c) => ({ ...c, expiry: e.target.value }))}
                          placeholder="MM/YY"
                          invalid={!!errors.expiry}
                        />
                      </Field>
                      <Field label="CVV" required error={errors.cvv}>
                        <Input
                          value={card.cvv}
                          onChange={(e) => setCard((c) => ({ ...c, cvv: e.target.value }))}
                          placeholder="123"
                          invalid={!!errors.cvv}
                        />
                      </Field>
                    </div>
                    <Field label="Name on card" required error={errors.name}>
                      <Input
                        value={card.name}
                        onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
                        placeholder="NANA KOFI"
                        invalid={!!errors.name}
                      />
                    </Field>
                  </div>
                )}

                <Button size="lg" fullWidth icon={Lock} onClick={handlePay}>
                  Pay Deposit {ghs(totalDue)} Securely
                </Button>

                <p className="flex items-center justify-center gap-1.5 text-center text-[11.5px] text-ink-500">
                  <ShieldCheck className="size-3.5 text-emerald-600" />
                  256-Bit Encrypted Secure Escrow · Refundable according to cancellation terms
                </p>
              </div>
            </Card>

            {performer && (
              <Card className="flex items-center gap-3">
                <img src={performer.avatar} alt={performer.name} className="size-11 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-ink-900">{performer.name}</p>
                  <p className="truncate text-[11.5px] text-ink-500">
                    <Landmark className="mr-1 inline size-3 text-plum-600" />
                    Payouts settled via {GH_NETWORKS[0].short}
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
