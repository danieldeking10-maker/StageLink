import { useState } from 'react'
import {
  BadgeCheck,
  Ban,
  Bell,
  CircleCheck,
  Eye,
  KeyRound,
  Mail,
  MapPin,
  MonitorSmartphone,
  Phone,
  ShieldCheck,
  Star,
  Upload,
  UserCog,
} from 'lucide-react'
import {
  Button,
  Card,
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
  Tabs,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { GH_CITIES, GH_REGIONS } from '@/lib/constants'
import { formatDate, ghsShort } from '@/lib/utils'

const SECTIONS = [
  { value: 'personal', label: 'Personal', icon: UserCog },
  { value: 'verification', label: 'Verification', icon: BadgeCheck },
  { value: 'security', label: 'Security', icon: KeyRound },
  { value: 'notifications', label: 'Notifications', icon: Bell },
  { value: 'privacy', label: 'Privacy', icon: Eye },
  { value: 'danger', label: 'Danger zone', icon: Ban },
]

const NOTIF_ROWS = ['Booking updates', 'Payments & receipts', 'Messages', 'Promotions & marketing']
const NOTIF_COLS = ['In-app', 'Email', 'SMS']

const SESSIONS = [
  { id: 's1', device: 'Chrome · Windows 11', location: 'Accra, Ghana', last: 'Active now', current: true },
  { id: 's2', device: 'StageLink Mobile · Android', location: 'Accra, Ghana', last: '2 hours ago' },
  { id: 's3', device: 'Safari · iPhone', location: 'Kumasi, Ghana', last: '3 days ago' },
]

function passwordStrength(pw) {
  let s = 0
  if (pw.length >= 8) s += 1
  if (/[A-Z]/.test(pw)) s += 1
  if (/[0-9]/.test(pw)) s += 1
  if (/[^A-Za-z0-9]/.test(pw)) s += 1
  return s
}

export default function ClientProfile() {
  const { client, pushToast } = useApp()
  const [section, setSection] = useState('personal')

  const [details, setDetails] = useState({
    fullName: client.name,
    email: client.email,
    phone: client.phone,
    city: client.city.split(',')[0].trim(),
    region: 'Greater Accra',
  })
  const [errors, setErrors] = useState({})

  const [twoFA, setTwoFA] = useState(true)
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' })

  const [privacy, setPrivacy] = useState({ visibility: 'Public', showPhone: true, searchable: true })

  const [notif, setNotif] = useState(() =>
    Object.fromEntries(
      NOTIF_ROWS.map((row) => [row, { 'In-app': true, Email: true, SMS: row === 'Booking updates' }]),
    ),
  )

  const [deactivateOpen, setDeactivateOpen] = useState(false)
  const [kycFiles, setKycFiles] = useState([])

  const strength = passwordStrength(pwd.next)
  const strengthLabel = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong'][strength]

  function saveDetails() {
    const next = {}
    if (!details.fullName.trim()) next.fullName = 'Enter your full name.'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(details.email)) next.email = 'Enter a valid email address.'
    if (!/^\+?\d[\d\s]{7,}$/.test(details.phone)) next.phone = 'Enter a valid phone number.'
    setErrors(next)
    if (Object.keys(next).length > 0) {
      pushToast({ tone: 'red', title: 'Check your details', description: 'Please fix the highlighted fields.' })
      return
    }
    pushToast({ tone: 'green', title: 'Profile updated', description: 'Your personal details have been saved.' })
  }

  function savePassword() {
    if (pwd.next.length < 8 || pwd.next !== pwd.confirm) {
      pushToast({ tone: 'red', title: 'Could not update password', description: 'Ensure it is 8+ characters and both entries match.' })
      return
    }
    pushToast({ tone: 'green', title: 'Password changed', description: 'Your new password is now active.' })
    setPwd({ current: '', next: '', confirm: '' })
  }

  function toggleNotif(row, col, value) {
    setNotif((prev) => ({ ...prev, [row]: { ...prev[row], [col]: value } }))
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Profile & Settings"
        title="Profile & Settings"
        description="Manage your personal details, verification, security and communication preferences."
        breadcrumb={[{ label: 'Client Dashboard', to: '/client' }, { label: 'Profile & Settings' }]}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* ------------------------------ Profile card --------------------------- */}
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <img src={client.avatar} alt={client.name} className="size-24 rounded-2xl object-cover" />
              <button
                type="button"
                onClick={() => pushToast({ title: 'Change photo', description: 'Photo uploads are available in the mobile app.' })}
                className="absolute -bottom-2 -right-2 grid size-9 place-items-center rounded-xl bg-plum-800 text-gold-200 shadow-[var(--shadow-lift)] transition hover:bg-plum-700 focus-ring"
                aria-label="Change photo"
              >
                <Upload className="size-4" />
              </button>
            </div>

            <h2 className="mt-4 flex items-center justify-center gap-1.5 font-display text-[18px] font-extrabold">
              {client.name}
              {client.verified && <BadgeCheck className="size-4.5 text-gold-600" />}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-ink-500">{client.email}</p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {client.verified ? (
                <StatusPill status="approved" label="Verified client" />
              ) : (
                <StatusPill status="pending" label="Unverified" />
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-gold-200 bg-gold-50 px-2.5 py-1 text-[11px] font-semibold text-gold-800">
                <Star className="size-3.5 fill-gold-500 text-gold-500" />
                {client.rating.toFixed(1)} rating
              </span>
            </div>

            <div className="mt-5 w-full space-y-2.5 border-t border-cream-200 pt-4 text-left">
              <p className="flex items-center gap-2 text-[12.5px] text-ink-600">
                <MapPin className="size-4 text-plum-600" /> {client.city}
              </p>
              <p className="flex items-center gap-2 text-[12.5px] text-ink-600">
                <Phone className="size-4 text-plum-600" /> {client.phone}
              </p>
              <p className="flex items-center gap-2 text-[12.5px] text-ink-600">
                <Mail className="size-4 text-plum-600" /> Member since {formatDate(client.since)}
              </p>
              <p className="flex items-center gap-2 text-[12.5px] text-ink-600">
                <ShieldCheck className="size-4 text-emerald-600" /> {client.disputes} disputes · clean record
              </p>
            </div>
          </div>
        </Card>

        {/* ------------------------------ Settings ------------------------------- */}
        <div className="space-y-4 lg:col-span-2">
          <Tabs tabs={SECTIONS.map(({ value, label }) => ({ value, label }))} value={section} onChange={setSection} />

          {section === 'personal' && (
            <SectionCard title="Personal details" subtitle="Keep your contact information up to date" icon={UserCog}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Full name" required error={errors.fullName} className="sm:col-span-2">
                  <Input
                    value={details.fullName}
                    onChange={(e) => setDetails((d) => ({ ...d, fullName: e.target.value }))}
                    invalid={!!errors.fullName}
                  />
                </Field>
                <Field label="Email address" required error={errors.email}>
                  <Input
                    type="email"
                    value={details.email}
                    onChange={(e) => setDetails((d) => ({ ...d, email: e.target.value }))}
                    invalid={!!errors.email}
                  />
                </Field>
                <Field label="Phone number" required error={errors.phone} hint="🇬🇭 Ghana (+233)">
                  <Input
                    value={details.phone}
                    onChange={(e) => setDetails((d) => ({ ...d, phone: e.target.value }))}
                    invalid={!!errors.phone}
                  />
                </Field>
                <Field label="City" required>
                  <Select value={details.city} onChange={(e) => setDetails((d) => ({ ...d, city: e.target.value }))}>
                    {GH_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Region" required>
                  <Select value={details.region} onChange={(e) => setDetails((d) => ({ ...d, region: e.target.value }))}>
                    {GH_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <div className="mt-4 flex justify-end">
                <Button icon={CircleCheck} onClick={saveDetails}>
                  Save changes
                </Button>
              </div>
            </SectionCard>
          )}

          {section === 'verification' && (
            <SectionCard title="Verification & KYC" subtitle="Build trust with verified badges" icon={BadgeCheck}>
              <ul className="space-y-3">
                <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
                  <div>
                    <p className="text-[13px] font-bold text-ink-900">Email address</p>
                    <p className="text-[12px] text-ink-500">{client.email}</p>
                  </div>
                  <StatusPill status="approved" label="Verified" />
                </li>
                <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-300 bg-white p-3.5">
                  <div>
                    <p className="text-[13px] font-bold text-ink-900">Phone number</p>
                    <p className="text-[12px] text-ink-500">{client.phone}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    icon={Phone}
                    onClick={() => pushToast({ tone: 'green', title: 'Verification code sent', description: 'Enter the code sent via SMS to verify your number.' })}
                  >
                    Verify phone
                  </Button>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-300 bg-white p-3.5">
                  <div>
                    <p className="text-[13px] font-bold text-ink-900">Ghana Card (National ID)</p>
                    <p className="text-[12px] text-ink-500">
                      {kycFiles.length > 0 ? `${kycFiles.length} file(s) uploaded` : 'Upload front and back of your Ghana Card'}
                    </p>
                  </div>
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-plum-200 bg-white px-3.5 text-[13px] font-semibold text-plum-800 transition hover:border-plum-300 hover:bg-plum-50 focus-ring">
                    <Upload className="size-4" strokeWidth={2.4} />
                    Upload
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => setKycFiles(Array.from(e.target.files || []).map((f) => f.name))}
                    />
                  </label>
                </li>
              </ul>
              <InfoNote tone="blue" className="mt-4">
                Verified clients get a badge on their profile and priority handling on disputes. Your documents are
                encrypted and never shared with performers.
              </InfoNote>
            </SectionCard>
          )}

          {section === 'security' && (
            <div className="space-y-4">
              <SectionCard title="Change password" subtitle="Use a strong, unique password" icon={KeyRound}>
                <div className="space-y-4">
                  <Field label="Current password">
                    <Input
                      type="password"
                      value={pwd.current}
                      onChange={(e) => setPwd((p) => ({ ...p, current: e.target.value }))}
                      placeholder="••••••••"
                    />
                  </Field>
                  <Field label="New password">
                    <Input
                      type="password"
                      value={pwd.next}
                      onChange={(e) => setPwd((p) => ({ ...p, next: e.target.value }))}
                      placeholder="••••••••"
                    />
                  </Field>
                  {pwd.next && (
                    <div>
                      <ProgressBar
                        value={strength * 25}
                        tone={strength <= 1 ? 'plum' : strength >= 3 ? 'green' : 'gold'}
                      />
                      <p className="mt-1 text-[11.5px] font-semibold text-ink-500">Password strength: {strengthLabel}</p>
                    </div>
                  )}
                  <Field label="Confirm new password">
                    <Input
                      type="password"
                      value={pwd.confirm}
                      onChange={(e) => setPwd((p) => ({ ...p, confirm: e.target.value }))}
                      placeholder="••••••••"
                    />
                  </Field>
                  <div className="flex justify-end">
                    <Button icon={CircleCheck} onClick={savePassword}>
                      Update password
                    </Button>
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Two-factor authentication" subtitle="Add an extra layer of account security" icon={ShieldCheck}>
                <Switch
                  checked={twoFA}
                  onChange={(v) => {
                    setTwoFA(v)
                    pushToast({
                      tone: v ? 'green' : 'plum',
                      title: v ? 'Two-factor enabled' : 'Two-factor disabled',
                      description: v ? 'A one-time code will be sent to your phone at sign-in.' : 'Your account is less protected without 2FA.',
                    })
                  }}
                  label="Require a one-time SMS code at every sign-in"
                />
              </SectionCard>

              <SectionCard title="Active sessions & devices" subtitle="Sign out of anything you do not recognise" icon={MonitorSmartphone}>
                <ul className="space-y-2.5">
                  {SESSIONS.map((s) => (
                    <li key={s.id} className="flex items-center gap-3 rounded-2xl border border-cream-300 bg-white p-3.5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700">
                        <MonitorSmartphone className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-bold text-ink-900">{s.device}</p>
                        <p className="text-[11.5px] text-ink-500">{s.location} · {s.last}</p>
                      </div>
                      {s.current ? (
                        <StatusPill status="confirmed" label="This device" />
                      ) : (
                        <Button size="xs" variant="ghost" className="text-rose-600 hover:bg-rose-50">
                          Sign out
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            </div>
          )}

          {section === 'notifications' && (
            <SectionCard title="Notification preferences" subtitle="Choose how we reach you" icon={Bell}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse">
                  <thead>
                    <tr className="border-b border-cream-200">
                      <th className="px-2 py-2.5 text-left text-[11.5px] font-bold uppercase tracking-wide text-ink-500">
                        Notification
                      </th>
                      {NOTIF_COLS.map((c) => (
                        <th key={c} className="px-2 py-2.5 text-center text-[11.5px] font-bold uppercase tracking-wide text-ink-500">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {NOTIF_ROWS.map((row) => (
                      <tr key={row} className="border-b border-cream-100 last:border-0">
                        <td className="px-2 py-3 text-[13px] font-semibold text-ink-800">{row}</td>
                        {NOTIF_COLS.map((col) => (
                          <td key={col} className="px-2 py-3">
                            <div className="flex justify-center">
                              <Switch
                                checked={notif[row][col]}
                                onChange={(v) => toggleNotif(row, col, v)}
                              />
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex justify-end">
                <Button
                  icon={CircleCheck}
                  onClick={() => pushToast({ tone: 'green', title: 'Preferences saved', description: 'Your notification settings have been updated.' })}
                >
                  Save preferences
                </Button>
              </div>
            </SectionCard>
          )}

          {section === 'privacy' && (
            <SectionCard title="Privacy" subtitle="Control what other users can see" icon={Eye}>
              <div className="space-y-5">
                <Field label="Profile visibility" hint="Who can see your profile and reviews">
                  <Select
                    value={privacy.visibility}
                    onChange={(e) => setPrivacy((p) => ({ ...p, visibility: e.target.value }))}
                  >
                    <option value="Public">Public — anyone on StageLink</option>
                    <option value="Registered">Registered users only</option>
                    <option value="Private">Only me</option>
                  </Select>
                </Field>
                <div className="space-y-4 rounded-2xl border border-cream-300 bg-cream-50 p-4">
                  <Switch
                    checked={privacy.showPhone}
                    onChange={(v) => setPrivacy((p) => ({ ...p, showPhone: v }))}
                    label="Show my phone number to confirmed performers"
                    description="Only shared after a booking is accepted."
                  />
                  <Switch
                    checked={privacy.searchable}
                    onChange={(v) => setPrivacy((p) => ({ ...p, searchable: v }))}
                    label="Allow performers to find me in search"
                    description="Helps performers who may want to work with you again."
                  />
                </div>
                <div className="flex justify-end">
                  <Button
                    icon={CircleCheck}
                    onClick={() => pushToast({ tone: 'green', title: 'Privacy saved', description: 'Your privacy settings have been updated.' })}
                  >
                    Save privacy settings
                  </Button>
                </div>
              </div>
            </SectionCard>
          )}

          {section === 'danger' && (
            <Card className="border-rose-200">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-600 text-white">
                  <Ban className="size-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-bold text-rose-800">Danger zone</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-600">
                    Deactivating your account hides your profile and cancels messaging, but keeps your booking
                    history for legal and tax records. This can be reversed by contacting support.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Button variant="danger" icon={Ban} onClick={() => setDeactivateOpen(true)}>
                      Deactivate account
                    </Button>
                    <span className="text-[11.5px] text-ink-500">
                      Your last booking value was {ghsShort(6550)}.
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={deactivateOpen}
        onClose={() => setDeactivateOpen(false)}
        title="Deactivate your account?"
        subtitle="This will hide your profile immediately."
        size="sm"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeactivateOpen(false)}>
              Keep my account
            </Button>
            <Button
              variant="danger"
              icon={Ban}
              onClick={() => {
                pushToast({ tone: 'red', title: 'Account deactivated', description: 'Contact support to reactivate your account at any time.' })
                setDeactivateOpen(false)
              }}
            >
              Yes, deactivate
            </Button>
          </div>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-600">
          You will be signed out and unable to book performers or send messages until you reactivate. Any upcoming
          bookings should be resolved first to avoid cancellation fees.
        </p>
      </Modal>
    </div>
  )
}
