import { useMemo, useState } from 'react'
import {
  Search,
  Download,
  Eye,
  UserX,
  UserCheck,
  MessageSquare,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Ban,
  CheckCircle2,
  XCircle,
  FileText,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  DataTable,
  Field,
  Input,
  Modal,
  PageHeader,
  Pagination,
  SectionCard,
  Select,
  StatusPill,
  Switch,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { adminUsers, platformAnalytics } from '@/data/mock'
import { GH_CITIES } from '@/lib/constants'
import { formatDate, ghsShort } from '@/lib/utils'

const ROLE_TONES = { Client: 'blue', 'Service Provider': 'plum', Both: 'gold' }
const PAGE_SIZE = 6

export default function Users() {
  const { pushToast } = useApp()
  const [rows, setRows] = useState(adminUsers)
  const [q, setQ] = useState('')
  const [role, setRole] = useState('All')
  const [status, setStatus] = useState('All')
  const [city, setCity] = useState('All')
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [selected, setSelected] = useState([])
  const [page, setPage] = useState(1)
  const [viewUser, setViewUser] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const filtered = useMemo(
    () =>
      rows.filter((u) => {
        const text = `${u.name} ${u.email}`.toLowerCase()
        if (q && !text.includes(q.toLowerCase())) return false
        if (role !== 'All' && u.role !== role) return false
        if (status !== 'All' && u.status !== status) return false
        if (city !== 'All' && u.city !== city) return false
        if (verifiedOnly && !u.verified) return false
        return true
      }),
    [rows, q, role, status, city, verifiedOnly],
  )

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const paged = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const allOnPageSelected = paged.length > 0 && paged.every((u) => selected.includes(u.id))

  function toggleRow(id) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function togglePage() {
    if (allOnPageSelected) {
      setSelected((prev) => prev.filter((id) => !paged.some((u) => u.id === id)))
    } else {
      setSelected((prev) => [...new Set([...prev, ...paged.map((u) => u.id)])])
    }
  }

  function applyStatus(ids, next) {
    setRows((prev) => prev.map((u) => (ids.includes(u.id) ? { ...u, status: next } : u)))
    const label = next === 'suspended' ? 'suspended' : 'reactivated'
    pushToast({
      tone: next === 'suspended' ? 'red' : 'green',
      title: `Account ${label}`,
      description: `${ids.length} user${ids.length > 1 ? 's' : ''} ${label}. Notifications sent.`,
    })
    setConfirm(null)
    setSelected([])
  }

  function exportCsv() {
    pushToast({
      title: 'Export started',
      description: `Preparing CSV for ${filtered.length} filtered user records.`,
    })
  }

  const columns = [
    {
      key: 'select',
      header: (
        <span onClick={(e) => e.stopPropagation()}>
          <Checkbox checked={allOnPageSelected} onChange={togglePage} />
        </span>
      ),
      render: (row) => (
        <span onClick={(e) => e.stopPropagation()}>
          <Checkbox checked={selected.includes(row.id)} onChange={() => toggleRow(row.id)} />
        </span>
      ),
    },
    {
      key: 'user',
      header: 'User',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-ink-900">{row.name}</p>
            <p className="truncate text-[11.5px] text-ink-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => <Badge tone={ROLE_TONES[row.role] || 'grey'}>{row.role}</Badge>,
    },
    {
      key: 'city',
      header: 'Location',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-[12.5px] text-ink-600">
          <MapPin className="size-3.5 text-ink-400" /> {row.city}
        </span>
      ),
    },
    { key: 'bookings', header: 'Bookings', align: 'right', render: (row) => <span className="font-semibold">{row.bookings}</span> },
    {
      key: 'volume',
      header: 'Lifetime volume',
      align: 'right',
      render: (row) => <span className="font-semibold">{ghsShort(row.volume)}</span>,
    },
    { key: 'status', header: 'Status', render: (row) => <StatusPill status={row.status} /> },
    {
      key: 'verified',
      header: 'Verified',
      align: 'center',
      render: (row) =>
        row.verified ? (
          <Badge tone="green" icon={ShieldCheck}>
            Verified
          </Badge>
        ) : (
          <Badge tone="grey" icon={ShieldAlert}>
            Unverified
          </Badge>
        ),
    },
    { key: 'joined', header: 'Joined', render: (row) => <span className="text-ink-600">{formatDate(row.joinedAt)}</span> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="xs" icon={Eye} onClick={() => setViewUser(row)}>
            View
          </Button>
          <Button
            variant={row.status === 'suspended' ? 'subtle' : 'ghost'}
            size="xs"
            icon={row.status === 'suspended' ? UserCheck : Ban}
            onClick={() => setConfirm({ user: row, action: row.status === 'suspended' ? 'activate' : 'suspend' })}
          >
            {row.status === 'suspended' ? 'Activate' : 'Suspend'}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="User management"
        title="Registered Users"
        description="Search, review and moderate every client and service provider account on StageLink."
        actions={
          <>
            <Button variant="outline" size="sm" icon={Download} onClick={exportCsv}>
              Export CSV
            </Button>
            <Button variant="secondary" size="sm" icon={MessageSquare} onClick={() => pushToast({ title: 'Broadcast composer', description: 'Select users to send a targeted message.' })}>
              Message users
            </Button>
          </>
        }
      />

      <SectionCard bodyClassName="p-0">
        <div className="grid gap-3 border-b border-cream-200 p-5 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Search" className="sm:col-span-2 lg:col-span-1">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
              <Input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setPage(1)
                }}
                placeholder="Name or email"
                className="pl-9"
              />
            </div>
          </Field>
          <Field label="Role">
            <Select value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }}>
              <option>All</option>
              <option>Client</option>
              <option>Service Provider</option>
              <option>Both</option>
            </Select>
          </Field>
          <Field label="Status">
            <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
              <option value="All">All</option>
              <option value="active">Active</option>
              <option value="pending">Pending Review</option>
              <option value="suspended">Suspended</option>
              <option value="deactivated">Deactivated</option>
            </Select>
          </Field>
          <Field label="City">
            <Select value={city} onChange={(e) => { setCity(e.target.value); setPage(1) }}>
              <option value="All">All cities</option>
              {GH_CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="Verified only">
            <div className="flex h-11 items-center">
              <Switch checked={verifiedOnly} onChange={(v) => { setVerifiedOnly(v); setPage(1) }} label="Verified accounts" />
            </div>
          </Field>
        </div>

        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-b border-cream-200 bg-gold-50 px-5 py-3">
            <span className="text-[13px] font-semibold text-plum-900">{selected.length} selected</span>
            <div className="flex flex-wrap gap-2">
              <Button variant="danger" size="xs" icon={Ban} onClick={() => applyStatus(selected, 'suspended')}>
                Suspend
              </Button>
              <Button variant="success" size="xs" icon={UserCheck} onClick={() => applyStatus(selected, 'active')}>
                Activate
              </Button>
              <Button variant="outline" size="xs" icon={MessageSquare} onClick={() => pushToast({ title: 'Message drafted', description: `Composing to ${selected.length} users.` })}>
                Send message
              </Button>
            </div>
            <Button variant="link" size="xs" className="ml-auto" onClick={() => setSelected([])}>
              Clear selection
            </Button>
          </div>
        )}

        <DataTable columns={columns} rows={paged} onRowClick={(row) => setViewUser(row)} empty="No users match the current filters." />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 px-5 py-4">
          <p className="text-[12.5px] text-ink-500">
            Showing {paged.length} of {platformAnalytics.totals.users.toLocaleString()} users
          </p>
          <Pagination page={current} pages={pages} onChange={setPage} />
        </div>
      </SectionCard>

      {/* Profile drill-down */}
      <Modal open={!!viewUser} onClose={() => setViewUser(null)} title="User profile" subtitle={viewUser?.email} size="lg"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="outline" size="sm" icon={MessageSquare} onClick={() => { pushToast({ title: 'Message sent', description: `Opening a thread with ${viewUser?.name}.` }); setViewUser(null) }}>
              Send message
            </Button>
            <Button
              variant={viewUser?.status === 'suspended' ? 'success' : 'danger'}
              size="sm"
              icon={viewUser?.status === 'suspended' ? UserCheck : UserX}
              onClick={() => { setConfirm({ user: viewUser, action: viewUser.status === 'suspended' ? 'activate' : 'suspend' }); setViewUser(null) }}
            >
              {viewUser?.status === 'suspended' ? 'Reactivate account' : 'Suspend account'}
            </Button>
          </div>
        }
      >
        {viewUser && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar name={viewUser.name} size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[15px] font-extrabold text-ink-900">{viewUser.name}</p>
                  <Badge tone={ROLE_TONES[viewUser.role] || 'grey'}>{viewUser.role}</Badge>
                  <StatusPill status={viewUser.status} />
                </div>
                <p className="mt-0.5 text-[12.5px] text-ink-500">{viewUser.email} · {viewUser.phone}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: 'Bookings', value: viewUser.bookings },
                { label: 'Lifetime volume', value: ghsShort(viewUser.volume) },
                { label: 'Joined', value: formatDate(viewUser.joinedAt) },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-cream-300 bg-cream-50 px-4 py-3">
                  <p className="text-[11.5px] font-semibold text-ink-500">{s.label}</p>
                  <p className="mt-1 font-display text-[18px] font-extrabold text-ink-900">{s.value}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="mb-2 text-[12.5px] font-bold text-ink-700">Verification documents</p>
              <div className="flex flex-wrap gap-2">
                <Badge tone="green" icon={CheckCircle2}>Email verified</Badge>
                <Badge tone="green" icon={CheckCircle2}>Phone verified</Badge>
                {viewUser.role !== 'Client' && <Badge tone="plum" icon={FileText}>Ghana Card</Badge>}
                {viewUser.role !== 'Client' && <Badge tone="plum" icon={FileText}>Business registration</Badge>}
                {!viewUser.verified && <Badge tone="amber" icon={XCircle}>ID pending review</Badge>}
              </div>
            </div>

            <div className="rounded-xl border border-cream-300 p-4">
              <p className="mb-3 text-[12.5px] font-bold text-ink-700">Recent booking activity</p>
              <ul className="space-y-2.5 text-[12.5px]">
                {[
                  { code: '#SL-2026-8842', note: 'Wedding Reception · GHS 5,500', status: 'confirmed' },
                  { code: '#SL-2026-8791', note: 'Corporate Gala · GHS 4,000', status: 'confirmed' },
                  { code: '#SL-2026-8703', note: 'Private Anniversary · GHS 6,500', status: 'completed' },
                ].map((b) => (
                  <li key={b.code} className="flex items-center justify-between gap-3">
                    <span className="text-ink-800">
                      <span className="font-semibold">{b.code}</span> · {b.note}
                    </span>
                    <StatusPill status={b.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm suspend / activate */}
      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.action === 'suspend' ? 'Suspend account' : 'Reactivate account'}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant={confirm?.action === 'suspend' ? 'danger' : 'success'}
              size="sm"
              icon={confirm?.action === 'suspend' ? Ban : UserCheck}
              onClick={() => applyStatus([confirm.user.id], confirm.action === 'suspend' ? 'suspended' : 'active')}
            >
              {confirm?.action === 'suspend' ? 'Suspend' : 'Reactivate'}
            </Button>
          </div>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-700">
          {confirm?.action === 'suspend'
            ? `Suspend ${confirm?.user?.name}? They will lose access to the platform and their public listings will be hidden until reactivated.`
            : `Reactivate ${confirm?.user?.name}? The account and any listings will become visible again immediately.`}
        </p>
      </Modal>
    </div>
  )
}
