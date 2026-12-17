import { useState } from 'react'
import {
  Bell,
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  FileText,
  Lock,
  Phone,
  Save,
  ShieldCheck,
  Upload,
  UserRoundCheck,
  Wallet,
} from 'lucide-react'
import {
  Button,
  Card,
  Checkbox,
  Field,
  InfoNote,
  Input,
  ProgressBar,
  SectionCard,
  Select,
  StatusPill,
  Switch,
  Tabs,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { providerKpis } from '@/data/mock'
import { GH_CITIES, GH_NETWORKS, GH_REGIONS, SERVICE_TYPES } from '@/lib/constants'

const DEPOSIT_OPTIONS = [20, 30, 40, 50, 100]
const CANCEL_OPTIONS = [
  'Flexible — full refund up to 7 days before',
  'Moderate — 50% refund up to 14 days before',
  'Strict — deposit non-refundable',
]
const NOTIF_ROWS = [
  { key: 'requests', label: 'New booking requests' },
  { key: 'acceptances', label: 'Booking acceptances' },
  { key: 'payments', label: 'Payments & payouts' },
  { key: 'messages', label: 'New messages' },
  { key: 'reminders', label: 'Event reminders' },
]
const CHANNELS = ['In-app', 'Email', 'SMS']

const DOC_ROWS = [
  { label: 'Ghana Card', status: 'approved', statusLabel: 'Approved' },
  { label: 'Business registration certificate', status: 'approved', statusLabel: 'Approved' },
  { label: 'Public liability insurance', status: 'pending', statusLabel: 'Under review' },
]

export default function ProviderSettings() {
  const { providerAccount, providerOwnerName, pushToast } = useApp()

  const [tab, setTab] = useState('profile')

  const [form, setForm] = useState({
    businessName: providerAccount?.name || providerOwnerName,
    tagline: providerAccount?.tagline || '',
    bio: providerAccount?.about || '',
    years: '7',
    languages: (providerAccount?.languages || []).join(', '),
    city: providerAccount?.city || 'Accra',
    region: providerAccount?.region || 'Greater Accra',
    travel: providerAccount?.travel ?? true,
    travelRadius: providerAccount?.travelRadiusKm || 400,
    packagePrice: String(providerAccount?.startingPrice || 6500),
    deposit: '40',
    cancelPolicy: CANCEL_OPTIONS[0],
    refundTerms:
      'Deposits are refundable up to 7 days before the event, less a 10% administrative fee. Final balance is due on the event day.',
    phone: providerAccount?.contact?.phone || '',
    email: providerAccount?.contact?.email || '',
    whatsapp: providerAccount?.contact?.phone || '',
    website: 'https://highlifekings.com',
    instagram: '@thehighlifekings',
    network: GH_NETWORKS[0].id,
    momo: '024 400 0000',
    bankName: 'GCB Bank',
    bankAccount: '****4471',
    bankAccountName: providerAccount?.name || '',
  })

  const [categories, setCategories] = useState(() => providerAccount?.categories || ['Musical Band'])
  const [notifState, setNotifState] = useState(() =>
    NOTIF_ROWS.reduce((acc, r) => {
      CHANNELS.forEach((c) => {
        acc[`${r.key}-${c}`] = true
      })
      return acc
    }, {}),
  )

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }))

  const completion = providerKpis.profileCompletion
  const missing = [
    { label: 'Public liability insurance document', done: false },
    { label: 'Add 8 more performance photos', done: false },
    { label: 'Confirm payout bank details', done: false },
    { label: 'Verify business registration', done: true },
  ]

  const tabs = [
    { value: 'profile', label: 'Business profile' },
    { value: 'charges', label: 'Charges & deposits' },
    { value: 'contact', label: 'Contact' },
    { value: 'payout', label: 'Payout details' },
    { value: 'notifications', label: 'Notifications' },
    { value: 'documents', label: 'Documents & compliance' },
  ]

  function toggleCategory(type) {
    setCategories((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
  }

  function toggleNotif(row, channel, value) {
    setNotifState((prev) => ({ ...prev, [`${row}-${channel}`]: value }))
  }

  function save() {
    pushToast({
      title: 'Changes saved',
      description: 'Your provider profile has been updated.',
    })
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      {/* LEFT — tabbed form */}
      <div className="min-w-0 space-y-5">
        <Tabs tabs={tabs} value={tab} onChange={setTab} variant="underline" />

        {tab === 'profile' && (
          <SectionCard title="Business Profile" subtitle="This is how clients discover you" icon={UserRoundCheck}>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name / business name" required>
                  <Input value={form.businessName} onChange={(e) => set({ businessName: e.target.value })} />
                </Field>
                <Field label="Tagline" required>
                  <Input
                    placeholder="e.g. 6-Piece Live Wedding & Corporate Band"
                    value={form.tagline}
                    onChange={(e) => set({ tagline: e.target.value })}
                  />
                </Field>
              </div>

              <Field label="Service types" hint="Select everything you offer — clients filter by these.">
                <div className="grid gap-2.5 rounded-xl border border-cream-300 bg-cream-50 p-3.5 sm:grid-cols-2">
                  {SERVICE_TYPES.map((type) => (
                    <Checkbox
                      key={type}
                      id={`st-${type}`}
                      checked={categories.includes(type)}
                      onChange={() => toggleCategory(type)}
                      label={type}
                    />
                  ))}
                </div>
              </Field>

              <Field label="Bio" hint={`${form.bio.length}/600 characters`}>
                <Textarea
                  rows={4}
                  maxLength={600}
                  value={form.bio}
                  onChange={(e) => set({ bio: e.target.value })}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Years of experience">
                  <Input type="number" min="0" value={form.years} onChange={(e) => set({ years: e.target.value })} />
                </Field>
                <Field label="Languages" hint="Comma-separated.">
                  <Input value={form.languages} onChange={(e) => set({ languages: e.target.value })} />
                </Field>
                <Field label="City" required>
                  <Select value={form.city} onChange={(e) => set({ city: e.target.value })}>
                    {GH_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Region" required>
                  <Select value={form.region} onChange={(e) => set({ region: e.target.value })}>
                    {GH_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <div className="rounded-xl border border-cream-300 bg-cream-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-bold text-ink-800">Willing to travel</p>
                    <p className="text-[11.5px] text-ink-500">Accept bookings outside your home city.</p>
                  </div>
                  <Switch checked={form.travel} onChange={(v) => set({ travel: v })} />
                </div>
                {form.travel && (
                  <Field label={`Travel radius — ${form.travelRadius} km`} className="mt-4">
                    <Input
                      type="range"
                      min="25"
                      max="500"
                      step="25"
                      value={form.travelRadius}
                      onChange={(e) => set({ travelRadius: Number(e.target.value) })}
                      className="h-11 accent-gold-500"
                    />
                  </Field>
                )}
              </div>
            </div>
          </SectionCard>
        )}

        {tab === 'charges' && (
          <SectionCard title="Charges & Deposits" subtitle="Default pricing and cancellation terms" icon={CreditCard}>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Default package price (GHS)" hint="Your headline 'starting at' price.">
                  <Input
                    type="number"
                    value={form.packagePrice}
                    onChange={(e) => set({ packagePrice: e.target.value })}
                  />
                </Field>
                <Field label="Deposit percentage" required>
                  <Select value={form.deposit} onChange={(e) => set({ deposit: e.target.value })}>
                    {DEPOSIT_OPTIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}%
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label="Cancellation policy" required>
                <Select value={form.cancelPolicy} onChange={(e) => set({ cancelPolicy: e.target.value })}>
                  {CANCEL_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Refund terms">
                <Textarea rows={4} value={form.refundTerms} onChange={(e) => set({ refundTerms: e.target.value })} />
              </Field>
              <InfoNote tone="plum" icon={ShieldCheck}>
                Deposits are held in StageLink escrow and released to you after the event is completed.
              </InfoNote>
            </div>
          </SectionCard>
        )}

        {tab === 'contact' && (
          <SectionCard title="Contact Details" subtitle="How clients and StageLink reach you" icon={Phone}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone number" required>
                <Input value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
              </Field>
              <Field label="Email address" required>
                <Input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
              </Field>
              <Field label="WhatsApp number">
                <Input value={form.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} />
              </Field>
              <Field label="Website">
                <Input value={form.website} onChange={(e) => set({ website: e.target.value })} />
              </Field>
              <Field label="Instagram handle">
                <Input value={form.instagram} onChange={(e) => set({ instagram: e.target.value })} />
              </Field>
              <Field label="TikTok handle">
                <Input placeholder="@yourhandle" />
              </Field>
            </div>
          </SectionCard>
        )}

        {tab === 'payout' && (
          <SectionCard title="Payout Details" subtitle="Where your earnings are settled" icon={Wallet}>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Mobile money network" required>
                  <Select value={form.network} onChange={(e) => set({ network: e.target.value })}>
                    {GH_NETWORKS.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="MoMo number" required>
                  <Input value={form.momo} onChange={(e) => set({ momo: e.target.value })} />
                </Field>
              </div>
              <div className="grid gap-4 border-t border-cream-100 pt-4 sm:grid-cols-3">
                <Field label="Bank name">
                  <Input value={form.bankName} onChange={(e) => set({ bankName: e.target.value })} />
                </Field>
                <Field label="Account number">
                  <Input value={form.bankAccount} onChange={(e) => set({ bankAccount: e.target.value })} />
                </Field>
                <Field label="Account name">
                  <Input value={form.bankAccountName} onChange={(e) => set({ bankAccountName: e.target.value })} />
                </Field>
              </div>
              <InfoNote tone="blue" icon={Building2}>
                Payout account changes are verified by StageLink within 24 hours before taking effect.
              </InfoNote>
            </div>
          </SectionCard>
        )}

        {tab === 'notifications' && (
          <SectionCard title="Notifications" subtitle="Choose how you want to be alerted" icon={Bell}>
            <div className="overflow-hidden rounded-xl border border-cream-300">
              <div className="grid grid-cols-4 gap-2 border-b border-cream-200 bg-cream-50 px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-wide text-ink-500">
                <span>Event</span>
                {CHANNELS.map((c) => (
                  <span key={c} className="text-center">
                    {c}
                  </span>
                ))}
              </div>
              {NOTIF_ROWS.map((r) => (
                <div
                  key={r.key}
                  className="grid grid-cols-4 items-center gap-2 border-b border-cream-100 px-4 py-3 last:border-0"
                >
                  <span className="text-[12.5px] font-medium text-ink-800">{r.label}</span>
                  {CHANNELS.map((c) => (
                    <div key={c} className="flex justify-center">
                      <Switch
                        checked={Boolean(notifState[`${r.key}-${c}`])}
                        onChange={(v) => toggleNotif(r.key, c, v)}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <InfoNote tone="amber" icon={Bell} className="mt-4">
              Booking and payment alerts are always enabled in-app for your account security.
            </InfoNote>
          </SectionCard>
        )}

        {tab === 'documents' && (
          <SectionCard title="Documents & Compliance" subtitle="Keep your verification up to date" icon={FileText}>
            <div className="space-y-2.5">
              {DOC_ROWS.map((doc) => (
                <div key={doc.label} className="flex items-center gap-3 rounded-xl border border-cream-200 px-3.5 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-cream-100 text-plum-700">
                    <Building2 className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-bold text-ink-900">{doc.label}</p>
                    <div className="mt-0.5">
                      <StatusPill status={doc.status} label={doc.statusLabel} />
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Upload}
                    onClick={() => pushToast({ title: 'Upload document', description: `Select a file for ${doc.label}.` })}
                    aria-label={`Upload ${doc.label}`}
                  />
                </div>
              ))}
            </div>
            <InfoNote tone="green" icon={CheckCircle2} className="mt-4">
              Your documents are in good standing — one item is under review and typically clears within 24 hours.
            </InfoNote>
          </SectionCard>
        )}
      </div>

      {/* RIGHT — completeness */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <Card>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-gold-600" />
            <h3 className="text-[15px] font-bold">Profile Completeness</h3>
          </div>
          <div className="mt-3">
            <ProgressBar label="Overall" value={completion} showValue />
          </div>
          <ul className="mt-4 space-y-2.5 border-t border-cream-100 pt-4">
            {missing.map((m) => (
              <li key={m.label} className="flex items-start gap-2.5 text-[12.5px]">
                {m.done ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                ) : (
                  <Lock className="mt-0.5 size-4 shrink-0 text-ink-400" />
                )}
                <span className={m.done ? 'text-ink-500 line-through' : 'font-medium text-ink-800'}>{m.label}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 space-y-2 border-t border-cream-100 pt-4">
            <Button
              fullWidth
              variant="outline"
              icon={Eye}
              onClick={() =>
                pushToast({ title: 'Opening public profile', description: `Viewing ${providerAccount?.name} as a client sees it.` })
              }
            >
              Preview public profile
            </Button>
            <Button fullWidth icon={Save} onClick={save}>
              Save changes
            </Button>
          </div>
          <InfoNote tone="gold" className="mt-4">
            Complete profiles rank higher in search and receive significantly more enquiries.
          </InfoNote>
        </Card>
      </div>
    </div>
  )
}
