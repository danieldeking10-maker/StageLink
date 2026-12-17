import { useMemo, useState } from 'react'
import {
  ShieldAlert,
  Gavel,
  Clock,
  Banknote,
  Send,
  Paperclip,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  FileText,
  Split,
  RefreshCw,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Field,
  InfoNote,
  Modal,
  PageHeader,
  SectionCard,
  Select,
  StatCard,
  Tabs,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { disputes as seedDisputes } from '@/data/mock'
import { cn, formatDate, ghs } from '@/lib/utils'

const CATEGORY_TONE = { Payment: 'plum', 'Non-delivery': 'red', Behaviour: 'amber', Quality: 'blue' }

const DECISIONS = {
  refund: { label: 'Refund client', variant: 'secondary', icon: Banknote },
  release: { label: 'Release to provider', variant: 'success', icon: CheckCircle2 },
  split: { label: 'Split 50 / 50', variant: 'outline', icon: Split },
  dismiss: { label: 'Dismiss case', variant: 'ghost', icon: XCircle },
}

function roleOf(from, c) {
  if (from === 'Admin') return 'admin'
  if (from === c.raisedBy) return 'reporter'
  return 'accused'
}

export default function Disputes() {
  const { pushToast } = useApp()
  const [cases, setCases] = useState(() => seedDisputes.map((d) => ({ ...d, internalNote: '', evidence: d.evidence || evidenceFor(d) })))
  const [tab, setTab] = useState('all')
  const [drafts, setDrafts] = useState({})
  const [decision, setDecision] = useState(null) // { case, type }
  const [justification, setJustification] = useState('')

  const stats = useMemo(() => {
    const open = cases.filter((c) => c.status === 'open').length
    const investigating = cases.filter((c) => c.status === 'investigating').length
    const resolved = cases.filter((c) => c.status === 'resolved').length
    const amount = cases.filter((c) => c.status !== 'resolved').reduce((s, c) => s + c.amount, 0)
    return { open, investigating, resolved, amount }
  }, [cases])

  const tabs = [
    { value: 'all', label: 'All cases', count: cases.length },
    { value: 'open', label: 'Open', count: stats.open },
    { value: 'investigating', label: 'Investigating', count: stats.investigating },
    { value: 'resolved', label: 'Resolved', count: stats.resolved },
  ]

  const list = tab === 'all' ? cases : cases.filter((c) => c.status === tab)

  function updateCase(id, patch) {
    setCases((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }

  function sendMessage(c) {
    const text = (drafts[c.id] || '').trim()
    if (!text) return
    updateCase(c.id, {
      messages: [...c.messages, { from: 'Admin', at: new Date().toISOString().slice(0, 10), text }],
    })
    setDrafts((prev) => ({ ...prev, [c.id]: '' }))
    pushToast({ title: 'Message sent', description: `Your reply was posted to case ${c.ref}.` })
  }

  function applyDecision() {
    const { case: c, type } = decision
    updateCase(c.id, { status: 'resolved' })
    pushToast({
      tone: type === 'refund' ? 'blue' : 'green',
      title: 'Case resolved',
      description: `${c.ref} — ${DECISIONS[type].label}. Justification recorded.`,
    })
    setDecision(null)
    setJustification('')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Resolution centre"
        title="Complaints & Dispute Resolution"
        description="Mediate complaints between clients and providers, review evidence and record fair outcomes."
        actions={
          <Button variant="outline" size="sm" icon={RefreshCw} onClick={() => pushToast({ title: 'Case list refreshed', description: 'Latest disputes loaded.' })}>
            Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Open" value={stats.open} icon={ShieldAlert} tone="red" />
        <StatCard label="Investigating" value={stats.investigating} icon={Clock} tone="amber" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="green" />
        <StatCard label="Avg. resolution time" value="3.4 days" sub="Last 90 days" icon={Gavel} tone="plum" />
        <StatCard label="Amount in dispute" value={ghs(stats.amount, { decimals: 0 })} icon={Banknote} tone="gold" />
      </div>

      <InfoNote icon={Info} tone="amber">
        <strong>SLA.</strong> High and critical priority disputes are resolved within 48 hours. All outcomes must include a
        written justification and are visible in the permanent audit record.
      </InfoNote>

      <Tabs tabs={tabs} value={tab} onChange={setTab} />

      <div className="space-y-5">
        {list.map((c) => (
          <SectionCard key={c.id} bodyClassName="p-0">
            <div className="grid lg:grid-cols-5">
              {/* LEFT — case detail + thread */}
              <div className="space-y-4 border-b border-cream-200 p-5 lg:col-span-3 lg:border-b-0 lg:border-r">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[12px] font-bold text-plum-800">{c.ref}</span>
                  <Badge tone={CATEGORY_TONE[c.category] || 'grey'}>{c.category}</Badge>
                  <Badge tone="grey" icon={Clock}>
                    {c.priority} priority
                  </Badge>
                </div>

                <div>
                  <h3 className="font-display text-[16px] font-extrabold text-ink-900">{c.subject}</h3>
                  <p className="mt-1 text-[12.5px] text-ink-500">{c.summary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-cream-50 px-4 py-3 text-[12.5px]">
                  <span>
                    <span className="text-ink-500">Raised by </span>
                    <span className="font-semibold text-ink-800">{c.raisedBy}</span>
                  </span>
                  <span className="text-ink-300">vs</span>
                  <span>
                    <span className="text-ink-500">Against </span>
                    <span className="font-semibold text-ink-800">{c.against}</span>
                  </span>
                  <span className="ml-auto font-bold text-gold-700">{ghs(c.amount, { decimals: 0 })}</span>
                </div>

                <div className="space-y-3">
                  <p className="text-[12px] font-bold uppercase tracking-wide text-ink-500">Conversation thread</p>
                  {c.messages.map((m, i) => {
                    const role = roleOf(m.from, c)
                    return (
                      <div
                        key={i}
                        className={cn(
                          'flex gap-2.5',
                          role === 'accused' && 'flex-row-reverse',
                          role === 'admin' && 'justify-center',
                        )}
                      >
                        {role !== 'admin' && <Avatar name={m.from} size="xs" />}
                        <div
                          className={cn(
                            'max-w-[80%] rounded-2xl px-3.5 py-2.5 text-[12.5px]',
                            role === 'reporter' && 'bg-plum-50 text-plum-900',
                            role === 'accused' && 'bg-cream-200 text-ink-800',
                            role === 'admin' && 'border border-gold-300 bg-gold-50 text-gold-900',
                          )}
                        >
                          <p className="mb-0.5 flex items-center gap-2 text-[11px] font-bold">
                            {m.from}
                            {role === 'admin' && <Badge tone="gold">Admin</Badge>}
                          </p>
                          <p className="leading-relaxed">{m.text}</p>
                          <p className="mt-1 text-right text-[10.5px] opacity-70">{formatDate(m.at)}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Textarea
                    rows={2}
                    value={drafts[c.id] || ''}
                    onChange={(e) => setDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))}
                    placeholder="Reply to both parties…"
                    className="flex-1"
                  />
                  <Button variant="secondary" size="sm" icon={Send} onClick={() => sendMessage(c)}>
                    Send
                  </Button>
                </div>
              </div>

              {/* RIGHT — case actions */}
              <div className="space-y-4 p-5 lg:col-span-2">
                <Field label="Case status">
                  <Select
                    value={c.status}
                    onChange={(e) => {
                      updateCase(c.id, { status: e.target.value })
                      pushToast({ title: 'Status updated', description: `${c.ref} moved to ${e.target.value}.` })
                    }}
                  >
                    <option value="open">Open</option>
                    <option value="investigating">Investigating</option>
                    <option value="resolved">Resolved</option>
                  </Select>
                </Field>

                <Field label="Internal notes" hint="Visible to administrators only.">
                  <Textarea
                    rows={3}
                    value={c.internalNote}
                    onChange={(e) => updateCase(c.id, { internalNote: e.target.value })}
                    placeholder="Record investigation findings…"
                  />
                </Field>

                <div>
                  <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-ink-500">Decision</p>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(DECISIONS).map(([key, d]) => (
                      <Button
                        key={key}
                        variant={d.variant}
                        size="sm"
                        icon={d.icon}
                        disabled={c.status === 'resolved'}
                        onClick={() => {
                          setDecision({ case: c, type: key })
                          setJustification('')
                        }}
                        className="justify-start"
                      >
                        {d.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-cream-300 p-3.5">
                  <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-ink-500">
                    <Paperclip className="size-3.5" /> Evidence attachments
                  </p>
                  <ul className="space-y-1.5">
                    {c.evidence.map((e) => (
                      <li key={e} className="flex items-center gap-2 text-[12.5px] text-ink-700">
                        <FileText className="size-3.5 text-ink-400" /> {e}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </SectionCard>
        ))}
      </div>

      {/* Decision confirm */}
      <Modal
        open={!!decision}
        onClose={() => setDecision(null)}
        title="Record decision"
        subtitle={decision ? `${decision.case.ref} · ${DECISIONS[decision.type].label}` : ''}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDecision(null)}>
              Cancel
            </Button>
            <Button
              variant={decision?.type === 'dismiss' ? 'ghost' : 'primary'}
              size="sm"
              icon={Gavel}
              disabled={!justification.trim()}
              onClick={applyDecision}
            >
              Confirm & resolve
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[12.5px] text-amber-800">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>A written justification is required and will be stored permanently in the dispute record.</span>
          </div>
          <Field label="Justification" required>
            <Textarea
              rows={4}
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="Explain the reasoning behind this decision…"
            />
          </Field>
        </div>
      </Modal>
    </div>
  )
}

function evidenceFor(d) {
  const base = ['Booking agreement.pdf', 'Payment receipt.png']
  if (d.category === 'Non-delivery') return [...base, 'Event attendance evidence.jpg', 'Chat transcript.txt']
  return [...base, 'Provider terms.pdf']
}
