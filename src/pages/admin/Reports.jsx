import { useMemo, useState } from 'react'
import {
  Flag,
  Eye,
  Trash2,
  Ban,
  AlertTriangle,
  ShieldCheck,
  Info,
  MessageSquare,
  Images,
  CheckCircle2,
  XCircle,
  FileText,
  User,
  Star,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  DataTable,
  Field,
  InfoNote,
  Modal,
  PageHeader,
  SectionCard,
  StatCard,
  StatusPill,
  Tabs,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { reportedContent as seedReports } from '@/data/mock'
import { img } from '@/lib/utils'

const TYPE_TONE = { Profile: 'plum', Review: 'blue', 'Gallery item': 'gold', Message: 'amber' }
const TYPE_ICON = { Profile: User, Review: Star, 'Gallery item': Images, Message: MessageSquare }

function ContextPreview({ item }) {
  if (item.type === 'Review') {
    return (
      <blockquote className="rounded-xl border-l-4 border-plum-300 bg-cream-50 px-4 py-3 text-[13px] italic text-ink-700">
        “Absolutely unprofessional, do not book this act under any circumstances. Total waste of money and a complete rip-off.”
        <footer className="mt-2 text-[11.5px] not-italic text-ink-500">— via {item.target}</footer>
      </blockquote>
    )
  }
  if (item.type === 'Message') {
    return (
      <div className="rounded-xl border border-cream-300 bg-cream-50 px-4 py-3 text-[13px] text-ink-700">
        <p>“Send the deposit to my personal MoMo number instead, the app is charging too much.”</p>
        <p className="mt-2 text-[11.5px] text-ink-500">Thread {item.target}</p>
      </div>
    )
  }
  return (
    <div className="overflow-hidden rounded-xl border border-cream-300">
      <img
        src={img(`${item.target} flagged content preview, ${item.type} on a Ghanaian entertainment booking platform`, 'landscape_4_3')}
        alt="Reported content preview"
        loading="lazy"
        className="aspect-[4/3] w-full object-cover"
      />
      <div className="flex items-center justify-between gap-2 bg-cream-50 px-3 py-2 text-[12px] text-ink-600">
        <span>{item.target}</span>
        <Badge tone="grey">{item.type}</Badge>
      </div>
    </div>
  )
}

export default function Reports() {
  const { pushToast } = useApp()
  const [rows, setRows] = useState(seedReports)
  const [tab, setTab] = useState('pending')
  const [review, setReview] = useState(null)
  const [justification, setJustification] = useState('')

  const counts = useMemo(
    () => ({
      pending: rows.filter((r) => r.status === 'pending').length,
      actioned: rows.filter((r) => r.status === 'actioned').length,
      dismissed: rows.filter((r) => r.status === 'dismissed').length,
      total: rows.length,
    }),
    [rows],
  )

  const tabs = [
    { value: 'pending', label: 'Pending', count: counts.pending },
    { value: 'actioned', label: 'Actioned', count: counts.actioned },
    { value: 'dismissed', label: 'Dismissed', count: counts.dismissed },
    { value: 'all', label: 'All', count: counts.total },
  ]

  const list = tab === 'all' ? rows : rows.filter((r) => r.status === tab)

  function decide(action) {
    const nextStatus = action === 'dismiss' ? 'dismissed' : 'actioned'
    const labels = {
      remove: 'Content removed',
      suspend: 'Account suspended',
      warn: 'Warning sent',
      dismiss: 'Report dismissed',
    }
    setRows((prev) =>
      prev.map((r) => (r.id === review.id ? { ...r, status: nextStatus, action: labels[action] } : r)),
    )
    pushToast({
      tone: action === 'dismiss' ? 'grey' : 'green',
      title: labels[action],
      description: `${review.type} · ${review.target} — decision recorded.`,
    })
    setReview(null)
    setJustification('')
  }

  const columns = [
    {
      key: 'type',
      header: 'Type',
      render: (r) => (
        <Badge tone={TYPE_TONE[r.type] || 'grey'} icon={TYPE_ICON[r.type]}>
          {r.type}
        </Badge>
      ),
    },
    { key: 'target', header: 'Target', render: (r) => <span className="font-medium text-ink-900">{r.target}</span> },
    { key: 'reportedBy', header: 'Reported by', render: (r) => <span className="text-ink-600">{r.reportedBy}</span> },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-ink-600">{r.reason}</span> },
    { key: 'at', header: 'Date', render: (r) => <span className="whitespace-nowrap text-ink-600">{r.at}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill status={r.status} /> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (r) => (
        <Button variant="ghost" size="xs" icon={Eye} onClick={() => { setReview(r); setJustification('') }}>
          Review
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Trust & safety"
        title="Reported Content & Moderation"
        description="Review flagged profiles, reviews, gallery items and messages, and take fair moderation action."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending review" value={counts.pending} icon={Flag} tone="amber" />
        <StatCard label="Actioned" value={counts.actioned} icon={ShieldCheck} tone="plum" />
        <StatCard label="Dismissed" value={counts.dismissed} icon={XCircle} tone="grey" />
        <StatCard label="Total reports" value={counts.total} sub="All time" icon={FileText} tone="gold" />
      </div>

      <Tabs tabs={tabs} value={tab} onChange={setTab} />

      <SectionCard bodyClassName="p-0">
        <DataTable columns={columns} rows={list} empty="No reports in this view." />
      </SectionCard>

      <InfoNote icon={Info} tone="plum">
        <strong>Moderation policy.</strong> Content that is abusive, fraudulent or misleading is removed and the account may be
        suspended. Every action requires a written justification and is retained for audit. Repeat offenders are escalated to
        account suspension.
      </InfoNote>

      <Modal
        open={!!review}
        onClose={() => setReview(null)}
        title="Review reported content"
        subtitle={review ? `${review.type} · reported by ${review.reportedBy}` : ''}
        size="lg"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={() => setReview(null)}>
              Close
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" icon={AlertTriangle} disabled={!justification.trim()} onClick={() => decide('warn')}>
                Send warning
              </Button>
              <Button variant="secondary" size="sm" icon={Ban} disabled={!justification.trim()} onClick={() => decide('suspend')}>
                Suspend account
              </Button>
              <Button variant="danger" size="sm" icon={Trash2} disabled={!justification.trim()} onClick={() => decide('remove')}>
                Remove content
              </Button>
              <Button variant="success" size="sm" icon={CheckCircle2} disabled={!justification.trim()} onClick={() => decide('dismiss')}>
                Dismiss report
              </Button>
            </div>
          </div>
        }
      >
        {review && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Avatar name={review.target} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-bold text-ink-900">{review.target}</p>
                <p className="text-[12px] text-ink-500">
                  Reason: <span className="font-medium text-ink-700">{review.reason}</span> · {review.at}
                </p>
              </div>
              <StatusPill status={review.status} />
            </div>

            <div>
              <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-ink-500">Reported item in context</p>
              <ContextPreview item={review} />
            </div>

            <Field label="Justification" required hint="Recorded in the moderation audit trail.">
              <Textarea
                rows={3}
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder="Explain the moderation decision…"
              />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  )
}
