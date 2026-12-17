import { useMemo, useState } from 'react'
import {
  UserCheck,
  XCircle,
  Clock,
  MapPin,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  RefreshCw,
  Info,
  Images,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  EmptyState,
  Field,
  InfoNote,
  Modal,
  PageHeader,
  SectionCard,
  Select,
  Tabs,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { pendingApplications } from '@/data/mock'
import { cn, formatDate, ghsShort, img, pluralize } from '@/lib/utils'

const RISK_TONE = { low: 'green', medium: 'amber' }
const REJECT_REASONS = [
  'Insufficient verification documents',
  'Portfolio / media does not meet quality standards',
  'Duplicate or fraudulent account',
  'Business details could not be verified',
  'Content violates platform policy',
]

function daysWaiting(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  return Math.max(0, days)
}

export default function Approvals() {
  const { pushToast } = useApp()
  const [decisions, setDecisions] = useState({})
  const [tab, setTab] = useState('pending')
  const [expanded, setExpanded] = useState(null)
  const [rejectApp, setRejectApp] = useState(null)
  const [rejectReason, setRejectReason] = useState(REJECT_REASONS[0])
  const [rejectNotes, setRejectNotes] = useState('')
  const [infoApp, setInfoApp] = useState(null)
  const [infoNotes, setInfoNotes] = useState('')
  const [missingDocs, setMissingDocs] = useState(['Signed performance contract'])

  const counts = useMemo(() => {
    const approved = pendingApplications.filter((a) => decisions[a.id] === 'approved').length
    const rejected = pendingApplications.filter((a) => decisions[a.id] === 'rejected').length
    const pending = pendingApplications.length - approved - rejected
    return { pending, approved, rejected, all: pendingApplications.length }
  }, [decisions])

  const tabs = [
    { value: 'pending', label: 'Pending', count: counts.pending },
    { value: 'approved', label: 'Approved', count: counts.approved },
    { value: 'rejected', label: 'Rejected', count: counts.rejected },
    { value: 'all', label: 'All', count: counts.all },
  ]

  const list = pendingApplications.filter((a) => {
    if (tab === 'all') return true
    if (tab === 'pending') return !decisions[a.id]
    return decisions[a.id] === tab
  })

  function approve(app) {
    setDecisions((prev) => ({ ...prev, [app.id]: 'approved' }))
    pushToast({
      tone: 'green',
      title: 'Application approved',
      description: `${app.name} has been approved and the provider notified.`,
    })
  }

  function reject() {
    setDecisions((prev) => ({ ...prev, [rejectApp.id]: 'rejected' }))
    pushToast({ tone: 'red', title: 'Application rejected', description: `${rejectApp.name} was notified of the decision.` })
    setRejectApp(null)
    setRejectNotes('')
    setRejectReason(REJECT_REASONS[0])
  }

  function requestInfo() {
    pushToast({
      title: 'Information requested',
      description: `${infoApp.name} has been asked to supply ${missingDocs.length} additional item${missingDocs.length > 1 ? 's' : ''}.`,
    })
    setInfoApp(null)
    setInfoNotes('')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Verification queue"
        title="Service Provider Applications"
        description="Review new service provider profiles, verify documents and approve listings for the marketplace."
        actions={
          <Button variant="outline" size="sm" icon={RefreshCw} onClick={() => pushToast({ title: 'Queue refreshed', description: 'Latest applications loaded.' })}>
            Refresh queue
          </Button>
        }
      />

      <InfoNote icon={Info} tone="plum">
        Approved profiles receive the <strong>Verified</strong> badge and become publicly listed across StageLink. Decisions are
        logged to the audit trail with the administrator identity and timestamp.
      </InfoNote>

      <Tabs tabs={tabs} value={tab} onChange={setTab} />

      {list.length === 0 ? (
        <SectionCard>
          <EmptyState
            icon={tab === 'approved' ? CheckCircle2 : tab === 'rejected' ? XCircle : Clock}
            title={`No ${tab === 'all' ? '' : tab} applications`}
            description={
              tab === 'approved'
                ? 'Approved applications will appear here once you take action on the queue.'
                : 'There are no applications in this view right now.'
            }
          />
        </SectionCard>
      ) : (
        <div className="space-y-4">
          {list.map((app) => {
            const decision = decisions[app.id]
            const waiting = daysWaiting(app.submittedAt)
            const isOpen = expanded === app.id
            return (
              <SectionCard key={app.id} bodyClassName="p-0">
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 gap-4">
                    <Avatar src={app.avatar} name={app.name} size="lg" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-[16px] font-extrabold text-ink-900">{app.name}</h3>
                        <Badge tone="plum">{app.serviceType}</Badge>
                        <Badge tone={RISK_TONE[app.risk] || 'grey'} dot>
                          {app.risk} risk
                        </Badge>
                        {decision === 'approved' && (
                          <Badge tone="green" icon={CheckCircle2}>
                            Approved
                          </Badge>
                        )}
                        {decision === 'rejected' && (
                          <Badge tone="red" icon={XCircle}>
                            Rejected
                          </Badge>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" /> {app.city}
                        </span>
                        <span>Submitted {formatDate(app.submittedAt)}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                          <Clock className="size-3.5" /> {waiting === 0 ? 'Today' : `${waiting} ${pluralize(waiting, 'day')} waiting`}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {app.documents.map((doc) => (
                          <Badge key={doc} tone="grey" icon={FileText}>
                            {doc}
                          </Badge>
                        ))}
                        <Badge tone="blue" icon={Images}>
                          {app.mediaCount} media files
                        </Badge>
                        <Badge tone="gold">From {ghsShort(app.priceFrom)}</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setExpanded(isOpen ? null : app.id)}
                    >
                      View submitted profile
                      <ChevronDown className={cn('size-4 transition', isOpen && 'rotate-180')} />
                    </Button>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-cream-200 bg-cream-50/60 p-5">
                    <p className="max-w-3xl text-[13px] leading-relaxed text-ink-700">{app.about}</p>
                    <p className="mb-2 mt-4 text-[12px] font-bold uppercase tracking-wide text-ink-500">Sample media</p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="aspect-[4/3] overflow-hidden rounded-xl border border-cream-300 bg-white">
                          <img
                            src={img(
                              `${app.name} ${app.serviceType} performing live at a Ghanaian event, stage lights, audience, professional photography, shot ${i + 1}`,
                              'landscape_4_3',
                            )}
                            alt={`${app.name} media ${i + 1}`}
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!decision && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-cream-200 px-5 py-4">
                    <Button variant="success" size="sm" icon={CheckCircle2} onClick={() => approve(app)}>
                      Approve
                    </Button>
                    <Button variant="outline" size="sm" icon={XCircle} onClick={() => setRejectApp(app)}>
                      Reject
                    </Button>
                    <Button variant="ghost" size="sm" icon={AlertTriangle} onClick={() => setInfoApp(app)}>
                      Request more information
                    </Button>
                  </div>
                )}
              </SectionCard>
            )
          })}
        </div>
      )}

      {/* Reject modal */}
      <Modal
        open={!!rejectApp}
        onClose={() => setRejectApp(null)}
        title="Reject application"
        subtitle={rejectApp?.name}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setRejectApp(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" icon={XCircle} onClick={reject}>
              Confirm rejection
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Reason" required>
            <Select value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}>
              {REJECT_REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          </Field>
          <Field label="Notes to provider" hint="This message is shared with the applicant.">
            <Textarea value={rejectNotes} onChange={(e) => setRejectNotes(e.target.value)} placeholder="Explain what needs to change before reapplying…" />
          </Field>
        </div>
      </Modal>

      {/* Request info modal */}
      <Modal
        open={!!infoApp}
        onClose={() => setInfoApp(null)}
        title="Request more information"
        subtitle={infoApp?.name}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setInfoApp(null)}>
              Cancel
            </Button>
            <Button variant="secondary" size="sm" icon={AlertTriangle} onClick={requestInfo}>
              Send request
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Message">
            <Textarea value={infoNotes} onChange={(e) => setInfoNotes(e.target.value)} placeholder="Add context for the applicant…" />
          </Field>
          <div>
            <p className="mb-2 text-[12.5px] font-semibold text-ink-700">Missing items checklist</p>
            <div className="space-y-2.5">
              {['Signed performance contract', 'Proof of business registration', 'Additional portfolio media', 'Public liability insurance'].map(
                (item) => (
                  <Checkbox
                    key={item}
                    id={item}
                    label={item}
                    checked={missingDocs.includes(item)}
                    onChange={(checked) =>
                      setMissingDocs((prev) => (checked ? [...prev, item] : prev.filter((d) => d !== item)))
                    }
                  />
                ),
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
