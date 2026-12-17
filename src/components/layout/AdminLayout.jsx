import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Megaphone,
  ShieldAlert,
  ShieldCheck,
  Tags,
  UserCheck,
  Users,
  Flag,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Avatar, Badge } from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { adminUser, disputes, pendingApplications, reportedContent } from '@/data/mock'
import { cn, formatDate } from '@/lib/utils'

const NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Registered Users', to: '/admin/users', icon: Users },
  { label: 'Provider Approvals', to: '/admin/approvals', icon: UserCheck, badge: pendingApplications.length },
  { label: 'Categories', to: '/admin/categories', icon: Tags },
  { label: 'Bookings Monitor', to: '/admin/bookings', icon: CalendarCheck },
  { label: 'Payments Monitor', to: '/admin/payments', icon: CreditCard },
  {
    label: 'Complaints & Disputes',
    to: '/admin/disputes',
    icon: ShieldAlert,
    badge: disputes.filter((d) => d.status !== 'resolved').length,
  },
  {
    label: 'Reported Content',
    to: '/admin/reports',
    icon: Flag,
    badge: reportedContent.filter((r) => r.status === 'pending').length,
  },
  { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
  { label: 'Reports & Analytics', to: '/admin/analytics', icon: BarChart3 },
]

const ROUTE_META = [
  { path: '/admin/users', crumbs: ['Registered Users'], title: 'Registered Users' },
  { path: '/admin/approvals', crumbs: ['Provider Approvals'], title: 'Service Provider Applications' },
  { path: '/admin/categories', crumbs: ['Categories'], title: 'Entertainment Categories' },
  { path: '/admin/bookings', crumbs: ['Bookings Monitor'], title: 'Bookings Monitor' },
  { path: '/admin/payments', crumbs: ['Payments Monitor'], title: 'Payments Monitor' },
  { path: '/admin/disputes', crumbs: ['Complaints & Disputes'], title: 'Complaints & Dispute Resolution' },
  { path: '/admin/reports', crumbs: ['Reported Content'], title: 'Reported Content & Moderation' },
  { path: '/admin/announcements', crumbs: ['Announcements'], title: 'Platform Announcements' },
  { path: '/admin/analytics', crumbs: ['Reports & Analytics'], title: 'Platform Reports & Analytics' },
  { path: '/admin', crumbs: [], title: 'Administration Overview' },
]

export function AdminLayout() {
  const { adminAuthed, signOut } = useApp()
  const location = useLocation()
  const navigate = useNavigate()

  if (!adminAuthed) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  const meta =
    ROUTE_META.filter((m) => location.pathname === m.path || location.pathname.startsWith(`${m.path}/`)).sort(
      (a, b) => b.path.length - a.path.length,
    )[0] || {}

  const crumbs = [{ label: 'Admin Console', to: '/admin' }, ...(meta.crumbs || []).map((c) => ({ label: c }))]

  return (
    <div className="min-h-screen canvas-texture lg:flex">
      <aside className="relative flex w-full shrink-0 flex-col overflow-hidden brand-gradient lg:sticky lg:top-0 lg:h-screen lg:w-[264px]">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold-500 via-gold-300 to-gold-600" />
        <div className="flex h-16 items-center gap-2.5 px-5">
          <Logo size="sm" />
        </div>
        <div className="mx-4 mb-3 rounded-xl border border-gold-400/25 bg-white/[0.07] px-3.5 py-3">
          <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-gold-300">
            <ShieldCheck className="size-3.5" /> Administrator
          </p>
          <p className="mt-1 truncate text-[12.5px] font-bold text-white">{adminUser.email}</p>
          <p className="text-[11px] text-plum-200/70">Email code verified</p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition',
                  isActive
                    ? 'bg-white/12 text-white shadow-[inset_0_0_0_1px_rgba(232,206,134,0.22)]'
                    : 'text-plum-100/75 hover:bg-white/[0.07] hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn('size-4.5 shrink-0', isActive ? 'text-gold-400' : 'text-plum-200/70')}
                    strokeWidth={2.1}
                  />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="grid size-5 min-w-5 place-items-center rounded-full bg-gold-500 px-1 text-[10.5px] font-bold text-plum-950">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="m-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3">
          <div className="flex items-center gap-2.5">
            <Avatar src={adminUser.avatar} name={adminUser.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold text-white">{adminUser.name}</p>
              <p className="truncate text-[11px] text-plum-200/70">{adminUser.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              signOut()
              navigate('/admin/login')
            }}
            className="mt-2.5 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11.5px] font-semibold text-plum-200/80 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-cream-300 bg-cream-100/60 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex h-16 items-center gap-3">
            <div className="min-w-0 flex-1">
              <nav className="hidden items-center gap-1.5 text-[11.5px] text-ink-500 sm:flex">
                {crumbs.map((c, i) => (
                  <span key={c.label} className="flex items-center gap-1.5">
                    <span className={i === crumbs.length - 1 ? 'font-semibold text-plum-800' : ''}>{c.label}</span>
                    {i < crumbs.length - 1 && <span className="text-ink-300">›</span>}
                  </span>
                ))}
              </nav>
              <h1 className="truncate font-display text-[17px] font-extrabold tracking-tight sm:text-[19px]">
                {meta.title || 'Admin Console'}
              </h1>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <Badge tone="green" icon={ShieldCheck}>
                Secure session
              </Badge>
              <span className="text-[11.5px] text-ink-500">Signed in {formatDate(adminUser.lastLogin)}</span>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-7">
          <div className="mx-auto w-full max-w-[1280px] animate-fade">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
