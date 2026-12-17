import { useMemo, useState } from 'react'
import {
  Megaphone,
  Send,
  Mail,
  MessageSquare,
  Clock,
  Copy,
  Trash2,
  Bell,
  Users,
  Info,
  CheckCircle2,
} from 'lucide-react'
import {
  Badge,
  Button,
  Checkbox,
  DataTable,
  Field,
  InfoNote,
  Input,
  Modal,
  PageHeader,
  ProgressBar,
  SectionCard,
  Select,
  StatusPill,
  Switch,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { announcements as seedAnnouncements, categories, platformAnalytics } from '@/data/mock'
import { GH_CITIES } from '@/lib/constants'
import { compactNumber, formatDate } from '@/lib/utils'

const MAX_BODY = 500

export default function Announcements() {
  const { pushToast } = useApp()
  const [rows, setRows] = useState(seedAnnouncements)
  const [confirm, setConfirm] = useState(null)
  const [form, setForm] = useState({
    title: '',
    body: '',
    audience: 'Everyone',
    city: GH_CITIES[0],
    category: categories[0].label,
    channels: { 'In-app': true, Email: false, SMS: false },
    schedule: false,
    sendAt: '',
    ctaLabel: '',
    ctaLink: '',
  })

  const audienceOptions = ['Everyone', 'Clients', 'Service providers', 'Specific city', 'Specific category']

  const recipients = useMemo(() => {
    switch (form.audience) {
      case 'Everyone':
        return platformAnalytics.totals.users
      case 'Clients':
        return 4204
      case 'Service providers':
        return platformAnalytics.totals.approvedProviders
      case 'Specific city':
        return 480
      case 'Specific category':
        return categories.find((c) => c.label === form.category)?.count || 240
      default:
        return 0
    }
  }, [form.audience, form.category])

  const activeChannels = Object.entries(form.channels).filter(([, v]) => v).map(([k]) => k)

  function update(patch) {
    setForm((f) => ({ ...f, ...patch }))
  }

  function publish() {
    const channelLabel = activeChannels.length ? activeChannels.join(' + ') : 'In-app'
    setRows((prev) => [
      {
        id: `an-${Date.now()}`,
        title: form.title,
        audience: form.audience,
        channel: channelLabel,
        sentAt: form.schedule && form.sendAt ? form.sendAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
        status: form.schedule ? 'scheduled' : 'sent',
        reach: recipients,
        openRate: 0,
      },
      ...prev,
    ])
    pushToast({
      tone: 'green',
      title: form.schedule ? 'Announcement scheduled' : 'Announcement published',
      description: `${form.title} · ${recipients.toLocaleString()} recipients across ${channelLabel}.`,
    })
    update({ title: '', body: '', ctaLabel: '', ctaLink: '' })
  }

  function duplicate(item) {
    setRows((prev) => [{ ...item, id: `an-${Date.now()}`, status: 'scheduled', openRate: 0 }, ...prev])
    pushToast({ title: 'Announcement duplicated', description: 'A draft copy was added as scheduled.' })
  }

  function remove() {
    setRows((prev) => prev.filter((r) => r.id !== confirm.id))
    pushToast({ tone: 'red', title: 'Announcement deleted', description: `${confirm.title} was removed.` })
    setConfirm(null)
  }

  const columns = [
    { key: 'title', header: 'Title', render: (r) => <span className="font-semibold text-ink-900">{r.title}</span> },
    { key: 'audience', header: 'Audience', render: (r) => <span className="text-ink-600">{r.audience}</span> },
    {
      key: 'channel',
      header: 'Channel',
      render: (r) => (
        <span className="flex flex-wrap gap-1">
          {r.channel.split(' + ').map((ch) => (
            <Badge key={ch} tone="grey">
              {ch}
            </Badge>
          ))}
        </span>
      ),
    },
    { key: 'sentAt', header: 'Sent / Scheduled', render: (r) => <span className="whitespace-nowrap text-ink-600">{formatDate(r.sentAt)}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill status={r.status} /> },
    { key: 'reach', header: 'Reach', align: 'right', render: (r) => <span className="font-semibold">{compactNumber(r.reach)}</span> },
    {
      key: 'openRate',
      header: 'Open rate',
      render: (r) => (
        <div className="w-28">
          <ProgressBar value={r.openRate} tone="gold" showValue />
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="xs" icon={Copy} onClick={() => duplicate(r)}>
            Duplicate
          </Button>
          <Button variant="ghost" size="xs" icon={Trash2} onClick={() => setConfirm(r)}>
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Communications"
        title="Platform Announcements"
        description="Broadcast updates to clients and service providers over in-app, email and SMS channels."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <SectionCard
          title="Compose announcement"
          subtitle="Draft a broadcast and choose your audience"
          icon={Megaphone}
          className="lg:col-span-2"
        >
          <div className="space-y-4">
            <Field label="Title" required>
              <Input value={form.title} onChange={(e) => update({ title: e.target.value })} placeholder="e.g. New payout schedule from January 2027" />
            </Field>

            <Field label="Body" required hint={`${form.body.length}/${MAX_BODY} characters`}>
              <Textarea
                rows={4}
                maxLength={MAX_BODY}
                value={form.body}
                onChange={(e) => update({ body: e.target.value })}
                placeholder="Write the announcement message…"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Audience">
                <Select value={form.audience} onChange={(e) => update({ audience: e.target.value })}>
                  {audienceOptions.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </Select>
              </Field>
              {form.audience === 'Specific city' && (
                <Field label="City">
                  <Select value={form.city} onChange={(e) => update({ city: e.target.value })}>
                    {GH_CITIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </Select>
                </Field>
              )}
              {form.audience === 'Specific category' && (
                <Field label="Category">
                  <Select value={form.category} onChange={(e) => update({ category: e.target.value })}>
                    {categories.map((c) => (
                      <option key={c.key}>{c.label}</option>
                    ))}
                  </Select>
                </Field>
              )}
              {form.audience !== 'Specific city' && form.audience !== 'Specific category' && (
                <Field label="Estimated recipients">
                  <div className="flex h-11 items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-[13px] font-semibold text-ink-800">
                    <Users className="size-4 text-plum-600" /> {recipients.toLocaleString()} recipients
                  </div>
                </Field>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Field label="Delivery channel" className="flex-1">
                <div className="flex flex-wrap gap-4 pt-1">
                  {['In-app', 'Email', 'SMS'].map((ch) => (
                    <Checkbox
                      key={ch}
                      id={`ch-${ch}`}
                      label={ch}
                      checked={form.channels[ch]}
                      onChange={(v) => update({ channels: { ...form.channels, [ch]: v } })}
                    />
                  ))}
                </div>
              </Field>
              <div className="flex items-center gap-3 rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-3">
                <Badge tone="plum" icon={Users}>
                  {recipients.toLocaleString()}
                </Badge>
                <span className="text-[12px] text-ink-500">estimated recipients</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Call-to-action label">
                <Input value={form.ctaLabel} onChange={(e) => update({ ctaLabel: e.target.value })} placeholder="View payout schedule" />
              </Field>
              <Field label="Call-to-action link">
                <Input value={form.ctaLink} onChange={(e) => update({ ctaLink: e.target.value })} placeholder="/provider/earnings" />
              </Field>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cream-300 p-3.5">
              <Switch
                label={form.schedule ? 'Send at a scheduled time' : 'Send immediately'}
                description={form.schedule ? 'Choose a date and time below' : 'Publishes to recipients right away'}
                checked={form.schedule}
                onChange={(v) => update({ schedule: v })}
              />
              {form.schedule && (
                <Input
                  type="datetime-local"
                  value={form.sendAt}
                  onChange={(e) => update({ sendAt: e.target.value })}
                  className="sm:w-56"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" size="md" icon={Send} disabled={!form.title.trim() || !form.body.trim()} onClick={publish}>
                {form.schedule ? 'Schedule announcement' : 'Publish announcement'}
              </Button>
              <Button variant="ghost" size="md" onClick={() => update({ title: '', body: '', ctaLabel: '', ctaLink: '' })}>
                Clear draft
              </Button>
            </div>
          </div>
        </SectionCard>

        {/* Preview */}
        <SectionCard title="Preview" subtitle="How the in-app notification will appear" icon={Bell}>
          <div className="rounded-2xl border border-cream-300 bg-cream-50 p-4">
            <div className="flex items-start gap-3 rounded-xl border border-cream-300 bg-white p-3.5 shadow-[var(--shadow-soft)]">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-800 text-gold-300">
                <Megaphone className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-ink-900">{form.title || 'Your announcement title'}</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-600">
                  {form.body || 'The announcement body will appear here as recipients see it in the notification centre.'}
                </p>
                {form.ctaLabel && (
                  <span className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-plum-700">
                    {form.ctaLabel} <Send className="size-3.5" />
                  </span>
                )}
                <p className="mt-2 text-[10.5px] text-ink-400">StageLink · Just now</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink-500">Channels</p>
              <div className="flex flex-wrap gap-2">
                {activeChannels.length ? (
                  activeChannels.map((ch) => {
                    const Icon = ch === 'Email' ? Mail : ch === 'SMS' ? MessageSquare : Bell
                    return (
                      <Badge key={ch} tone="plum" icon={Icon}>
                        {ch}
                      </Badge>
                    )
                  })
                ) : (
                  <Badge tone="grey">No channel selected</Badge>
                )}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      <InfoNote icon={Info} tone="blue">
        Announcements are delivered to the selected audience only. SMS messages are charged at GHS 0.05 per recipient and are
        limited to 160 characters.
      </InfoNote>

      <SectionCard
        title="Past announcements"
        subtitle={`${rows.length} broadcasts`}
        icon={Clock}
        bodyClassName="p-0"
      >
        <DataTable columns={columns} rows={rows} empty="No announcements yet." />
      </SectionCard>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title="Delete announcement"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" icon={Trash2} onClick={remove}>
              Delete
            </Button>
          </div>
        }
      >
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[12.5px] text-amber-800">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>
            Delete <strong>{confirm?.title}</strong>? {confirm?.status === 'sent' ? 'This broadcast has already been delivered and the record will be archived.' : 'This scheduled announcement will not be sent.'}
          </span>
        </div>
      </Modal>
    </div>
  )
}
