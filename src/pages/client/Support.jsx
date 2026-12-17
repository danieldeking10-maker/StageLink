import { useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  CircleHelp,
  Clock,
  Flag,
  Headphones,
  Mail,
  MessageCircle,
  Phone,
  Send,
  ShieldAlert,
  Upload,
} from 'lucide-react'
import {
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  SectionCard,
  Select,
  StatusPill,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { disputes, platform } from '@/data/mock'
import { cn, formatDate, relativeTime } from '@/lib/utils'

const CATEGORIES = [
  'Booking issue',
  'Payment issue',
  'Provider conduct',
  'Fraudulent account',
  'Other',
]

const TICKETS = [
  {
    id: 'tk1',
    ref: 'SL-TKT-4412',
    subject: 'Deposit paid but booking still shows pending',
    category: 'Payment issue',
    status: 'investigating',
    openedAt: '2026-12-15',
    lastUpdate: '2026-12-16T14:20:00',
    thread: [
      { from: 'You', at: '2026-12-15T09:10:00', text: 'I paid the deposit for #SL-8842 via MTN MoMo but the booking still shows deposit due.' },
      { from: 'StageLink Support', at: '2026-12-15T11:02:00', text: 'Thanks Nana. We can see the transaction SL-TXN-90231 held in escrow and are reconciling it with the booking record.' },
      { from: 'StageLink Support', at: '2026-12-16T14:20:00', text: 'We have confirmed the payment and will update the booking status within 24 hours. No further action needed from you.' },
    ],
  },
  {
    id: 'tk2',
    ref: 'SL-TKT-4390',
    subject: 'Need a VAT invoice for the corporate gala',
    category: 'Booking issue',
    status: 'resolved',
    openedAt: '2026-12-02',
    lastUpdate: '2026-12-04T10:15:00',
    thread: [
      { from: 'You', at: '2026-12-02T08:30:00', text: 'Could you issue a VAT invoice addressed to my company for booking #SL-8791?' },
      { from: 'StageLink Support', at: '2026-12-04T10:15:00', text: 'Your invoice has been generated and emailed. A copy is attached to the booking receipts page.' },
    ],
  },
  {
    id: 'tk3',
    ref: 'SL-TKT-4361',
    subject: 'Request to adjust the wedding setlist timing',
    category: 'Booking issue',
    status: 'open',
    openedAt: '2026-12-11',
    lastUpdate: '2026-12-11T16:45:00',
    thread: [
      { from: 'You', at: '2026-12-11T16:45:00', text: 'We would like the live set to begin 30 minutes later than planned. Is that possible?' },
    ],
  },
]

const FAQS = [
  {
    q: 'How does StageLink escrow protect my deposit?',
    a: 'Your deposit is held by Ghana Gateway (Paystack/Flutterwave) and only released to the performer after the event is completed and confirmed. If something goes wrong, the funds remain protected while we investigate.',
  },
  {
    q: 'What happens if a performer cancels on me?',
    a: 'You receive a full refund of your deposit and platform fee, plus support in sourcing a replacement at short notice. Raise a complaint here and mark it as urgent.',
  },
  {
    q: 'When is the final balance due?',
    a: 'The remaining balance is typically due on the event day, once the performance has been delivered. You can settle it from the Payments & Receipts page.',
  },
  {
    q: 'Can I change my event date after booking?',
    a: 'Yes, subject to the performer’s availability. Message the performer first, then update the booking so any revised terms and deposits are applied.',
  },
  {
    q: 'How do I get a receipt or invoice?',
    a: 'Every payment has a downloadable receipt under Payments & Receipts. For company invoices, raise a support ticket and we will issue one within one working day.',
  },
  {
    q: 'Which payment methods are supported?',
    a: 'Mobile Money (MTN MoMo, Telecel Cash, AT Money) and bank cards (Visa, Mastercard, gh-link). All payments run through our escrow gateway.',
  },
]

export default function ClientSupport() {
  const { myBookings, pushToast } = useApp()
  const [form, setForm] = useState({ category: CATEGORIES[0], booking: myBookings[0]?.id || '', subject: '', description: '' })
  const [files, setFiles] = useState([])
  const [errors, setErrors] = useState({})
  const [expanded, setExpanded] = useState('tk1')
  const [faqOpen, setFaqOpen] = useState(0)

  const disputeCards = [disputes[0]].map((d) => ({
    id: d.id,
    ref: d.ref,
    subject: d.subject,
    category: d.category === 'Payment' ? 'Payment issue' : d.category,
    status: d.status,
    openedAt: d.openedAt,
    lastUpdate: d.messages[d.messages.length - 1]?.at,
    thread: d.messages.map((m) => ({ from: m.from, at: m.at, text: m.text })),
    priority: d.priority,
  }))

  const tickets = [...TICKETS, ...disputeCards]

  function submit() {
    const next = {}
    if (!form.category) next.category = 'Please choose a category.'
    if (!form.subject.trim()) next.subject = 'Please enter a subject.'
    if (form.description.trim().length < 10) next.description = 'Please describe the issue in a little more detail.'
    setErrors(next)
    if (Object.keys(next).length > 0) {
      pushToast({ tone: 'red', title: 'Some fields need attention', description: 'Please complete the highlighted fields.' })
      return
    }
    pushToast({
      tone: 'green',
      title: 'Complaint submitted',
      description: `Reference SL-TKT-${4500 + tickets.length} created. Our team will respond within 24 hours.`,
    })
    setForm({ category: CATEGORIES[0], booking: myBookings[0]?.id || '', subject: '', description: '' })
    setFiles([])
    setErrors({})
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Help & Dispute Support"
        title="Help & Dispute Support"
        description="Raise a complaint, follow your tickets and reach our Ghana-based support team."
        breadcrumb={[{ label: 'Client Dashboard', to: '/client' }, { label: 'Help & Dispute Support' }]}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* ------------------------------ Left column ---------------------------- */}
        <div className="space-y-5 lg:col-span-2">
          <SectionCard
            title="Submit a complaint"
            subtitle="Tell us what happened and we will investigate"
            icon={Flag}
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Category" required error={errors.category}>
                  <Select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Related booking">
                  <Select
                    value={form.booking}
                    onChange={(e) => setForm((f) => ({ ...f, booking: e.target.value }))}
                  >
                    <option value="">Not linked to a booking</option>
                    {myBookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.code} · {b.providerName}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field label="Subject" required error={errors.subject}>
                <Input
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Briefly summarise the issue"
                  invalid={!!errors.subject}
                />
              </Field>

              <Field label="Description" required error={errors.description} hint="Include dates, references and what outcome you expect.">
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Describe your complaint in detail…"
                />
              </Field>

              <div>
                <p className="mb-1.5 text-[12.5px] font-semibold text-ink-700">Evidence</p>
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-cream-300 bg-cream-50 px-4 py-7 text-center transition hover:border-gold-400 hover:bg-gold-50">
                  <span className="grid size-11 place-items-center rounded-xl bg-white text-plum-700 shadow-[var(--shadow-soft)]">
                    <Upload className="size-5" />
                  </span>
                  <span className="text-[13px] font-semibold text-ink-800">Upload photos or documents</span>
                  <span className="text-[11.5px] text-ink-500">PNG, JPG or PDF up to 10MB each</span>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => setFiles(Array.from(e.target.files || []).map((f) => f.name))}
                  />
                </label>
                {files.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {files.map((name) => (
                      <li key={name} className="flex items-center gap-1.5 text-[12px] text-ink-600">
                        <Clock className="size-3.5 text-plum-600" />
                        {name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Button icon={Send} onClick={submit}>
                Submit complaint
              </Button>
            </div>
          </SectionCard>

          {/* -------------------------- Your support tickets ----------------------- */}
          <SectionCard title="Your support tickets" subtitle={`${tickets.length} active & recent`} icon={Headphones}>
            <ul className="space-y-3">
              {tickets.map((t) => {
                const isOpen = expanded === t.id
                return (
                  <li key={t.id} className="overflow-hidden rounded-2xl border border-cream-300">
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : t.id)}
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-cream-50 focus-ring"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[13.5px] font-bold text-ink-900">{t.subject}</p>
                          <StatusPill status={t.status} />
                          {t.priority === 'high' && <StatusPill status="high" label="High priority" />}
                        </div>
                        <p className="mt-1 text-[11.5px] text-ink-500">
                          {t.ref} · {t.category} · Opened {formatDate(t.openedAt)}
                        </p>
                      </div>
                      <span className="hidden shrink-0 text-right text-[11px] text-ink-400 sm:block">
                        Updated
                        <br />
                        {t.lastUpdate ? relativeTime(t.lastUpdate) : '—'}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="size-4 shrink-0 text-ink-400" />
                      ) : (
                        <ChevronDown className="size-4 shrink-0 text-ink-400" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="space-y-3 border-t border-cream-200 bg-cream-50 px-4 py-4 animate-fade">
                        {t.thread.map((m, i) => (
                          <div
                            key={i}
                            className={cn(
                              'max-w-[90%] rounded-2xl border px-3.5 py-2.5',
                              m.from === 'You'
                                ? 'ml-auto border-plum-100 bg-plum-800 text-gold-100'
                                : 'border-cream-300 bg-white text-ink-800',
                            )}
                          >
                            <p className={cn('text-[11px] font-bold', m.from === 'You' ? 'text-gold-300' : 'text-plum-700')}>
                              {m.from}
                            </p>
                            <p className="mt-0.5 text-[12.5px] leading-relaxed">{m.text}</p>
                            <p className={cn('mt-1 text-[10.5px]', m.from === 'You' ? 'text-plum-200/80' : 'text-ink-400')}>
                              {relativeTime(m.at)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </SectionCard>
        </div>

        {/* ------------------------------ Right column --------------------------- */}
        <aside className="space-y-5 lg:col-span-1">
          <SectionCard title="Ways to reach us" subtitle="Ghana-based support team" icon={Headphones}>
            <ul className="space-y-2.5">
              <li>
                <a href={`tel:${platform.supportPhone}`} className="flex items-center gap-3 rounded-2xl border border-cream-300 bg-white p-3.5 transition hover:border-plum-200">
                  <span className="grid size-9 place-items-center rounded-xl bg-plum-50 text-plum-700"><Phone className="size-4" /></span>
                  <div><p className="text-[12.5px] font-bold text-ink-900">Call support</p><p className="text-[11.5px] text-ink-500">{platform.supportPhone}</p></div>
                </a>
              </li>
              <li>
                <a href={`mailto:${platform.supportEmail}`} className="flex items-center gap-3 rounded-2xl border border-cream-300 bg-white p-3.5 transition hover:border-plum-200">
                  <span className="grid size-9 place-items-center rounded-xl bg-plum-50 text-plum-700"><Mail className="size-4" /></span>
                  <div><p className="text-[12.5px] font-bold text-ink-900">Email us</p><p className="text-[11.5px] text-ink-500">{platform.supportEmail}</p></div>
                </a>
              </li>
              <li>
                <a href={`https://wa.me/${platform.whatsapp.replace(/[^0-9]/g, '')}`} className="flex items-center gap-3 rounded-2xl border border-cream-300 bg-white p-3.5 transition hover:border-plum-200">
                  <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><MessageCircle className="size-4" /></span>
                  <div><p className="text-[12.5px] font-bold text-ink-900">WhatsApp</p><p className="text-[11.5px] text-ink-500">{platform.whatsapp}</p></div>
                </a>
              </li>
            </ul>
          </SectionCard>

          <Card className="border-rose-200 bg-rose-50">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-600 text-white"><ShieldAlert className="size-4" /></span>
              <div>
                <p className="text-[13.5px] font-bold text-rose-800">Emergency or urgent help</p>
                <p className="mt-1 text-[12px] leading-relaxed text-rose-700">
                  If a performer has not arrived or you suspect fraud, call our 24/7 line immediately.
                </p>
                <Button href={`tel:${platform.supportPhone}`} size="sm" variant="danger" icon={Phone} className="mt-3">
                  Call the urgent line
                </Button>
              </div>
            </div>
          </Card>

          <SectionCard title="Frequently asked questions" icon={CircleHelp}>
            <ul className="divide-y divide-cream-100">
              {FAQS.map((f, i) => {
                const open = faqOpen === i
                return (
                  <li key={f.q}>
                    <button
                      type="button"
                      onClick={() => setFaqOpen(open ? -1 : i)}
                      className="flex w-full items-center gap-2 py-3 text-left focus-ring"
                    >
                      <span className="min-w-0 flex-1 text-[13px] font-semibold text-ink-800">{f.q}</span>
                      {open ? <ChevronUp className="size-4 shrink-0 text-plum-600" /> : <ChevronDown className="size-4 shrink-0 text-ink-400" />}
                    </button>
                    {open && <p className="pb-3 text-[12.5px] leading-relaxed text-ink-600 animate-fade">{f.a}</p>}
                  </li>
                )
              })}
            </ul>
          </SectionCard>

          <Card className="border-plum-200 bg-plum-50">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-800 text-gold-200"><Flag className="size-4" /></span>
              <div>
                <p className="text-[13.5px] font-bold text-ink-900">Report a fraudulent account</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-600">
                  Spotted a fake profile or suspicious payment request? Let us know and we will verify it within 24 hours.
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Send}
                  className="mt-3"
                  onClick={() => {
                    setForm((f) => ({ ...f, category: 'Fraudulent account' }))
                    pushToast({ tone: 'red', title: 'Fraud report started', description: 'Complete the form above with the account details.' })
                  }}
                >
                  Report an account
                </Button>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}
