import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeftRight, Bell, CheckCircle2, LogOut, Menu, Search, ShieldCheck, Wallet, X } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Avatar, Badge } from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn, ghs, relativeTime } from '@/lib/utils'

/**
 * Shared dashboard chrome: plum sidebar, breadcrumb topbar, notification panel.
 */
export function DashboardShell({
  nav,
  roleLabel,
  roleValue,
  switchLabel,
  onSwitch,
  user,
  baseLabel,
  homePath,
  routeMeta = [],
  walletValue,
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    signOut,
    notifList,
    unreadNotifications,
    markAllNotificationsRead,
    toggleRole,
  } = useApp()

  const [mobileNav, setMobileNav] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const bellRef = useClickOutside(() => setBellOpen(false), bellOpen)

  useEffect(() => {
    setMobileNav(false)
  }, [location.pathname])

  // Best (longest) prefix match against the route metadata table.
  const meta =
    routeMeta
      .filter((m) => location.pathname === m.path || location.pathname.startsWith(`${m.path}/`))
      .sort((a, b) => b.path.length - a.path.length)[0] || {}

  const crumbs = [{ label: baseLabel, to: homePath }, ...(meta.crumbs || []).map((c) => ({ label: c }))]

  return (
    <div className="min-h-screen canvas-texture lg:flex">
      {/* ---------------- Sidebar ---------------- */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col overflow-hidden brand-gradient transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          mobileNav ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* decorative waves */}
        <svg
          className="pointer-events-none absolute -bottom-10 left-0 w-full opacity-25"
          viewBox="0 0 268 200"
          fill="none"
          aria-hidden="true"
        >
          {[0, 26, 52, 78].map((offset, i) => (
            <path
              key={offset}
              d={`M-10 ${170 - offset} C 60 ${120 - offset}, 120 ${210 - offset}, 280 ${110 - offset}`}
              stroke="#e8ce86"
              strokeOpacity={0.5 - i * 0.1}
              strokeWidth="1.1"
            />
          ))}
          {[...Array(22)].map((_, i) => (
            <circle
              key={i}
              cx={(i * 37) % 268}
              cy={40 + ((i * 53) % 140)}
              r={0.9 + (i % 3) * 0.5}
              fill="#e8ce86"
              fillOpacity={0.5 - (i % 4) * 0.1}
            />
          ))}
        </svg>

        <div className="relative flex h-16 shrink-0 items-center justify-between px-5">
          <Link to="/" className="focus-ring rounded-lg">
            <Logo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileNav(false)}
            className="grid size-8 place-items-center rounded-lg text-plum-100 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X className="size-4.5" />
          </button>
        </div>

        {/* role switcher */}
        <div className="relative mx-4 mt-3 rounded-2xl border border-gold-400/25 bg-white/[0.07] p-3.5 backdrop-blur">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-gold-300/80">Role</p>
          <p className="mt-1 flex items-center gap-1.5 text-[14px] font-bold text-white">
            {roleLabel}
            <CheckCircle2 className="size-4 text-gold-400" />
          </p>
          <button
            type="button"
            onClick={() => {
              if (onSwitch) onSwitch()
              else toggleRole()
            }}
            className="mt-2.5 flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[12px] font-semibold text-gold-200 transition hover:border-gold-400/40 hover:bg-white/10 focus-ring"
          >
            {switchLabel}
            <ArrowLeftRight className="size-3.5" />
          </button>
          <span className="sr-only">{roleValue}</span>
        </div>

        <nav className="relative mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition',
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
                  {isActive && (
                    <span className="absolute left-0 h-6 w-[3px] rounded-r-full bg-gold-400" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* user card */}
        <div className="relative m-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3 backdrop-blur">
          <div className="flex items-center gap-2.5">
            <Avatar src={user.avatar} name={user.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-plum-200/70">{user.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              signOut()
              navigate('/')
            }}
            className="mt-2.5 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11.5px] font-semibold text-plum-200/80 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </aside>

      {mobileNav && (
        <div
          className="fixed inset-0 z-40 bg-plum-950/50 backdrop-blur-sm lg:hidden animate-fade"
          onClick={() => setMobileNav(false)}
        />
      )}

      {/* ---------------- Main ---------------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-cream-300 bg-cream-100/60 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex h-16 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNav(true)}
              className="grid size-9 shrink-0 place-items-center rounded-xl border border-cream-300 bg-white text-plum-700 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-4.5" />
            </button>

            <div className="min-w-0 flex-1">
              <nav className="hidden items-center gap-1.5 text-[11.5px] text-ink-500 sm:flex">
                {crumbs.map((c, i) => (
                  <span key={c.label} className="flex items-center gap-1.5">
                    {c.to ? (
                      <Link to={c.to} className="transition hover:text-plum-700">
                        {c.label}
                      </Link>
                    ) : (
                      <span className="font-semibold text-plum-800">{c.label}</span>
                    )}
                    {i < crumbs.length - 1 && <span className="text-ink-300">›</span>}
                  </span>
                ))}
              </nav>
              <h1 className="truncate font-display text-[17px] font-extrabold tracking-tight sm:text-[19px]">
                {meta.title || baseLabel}
              </h1>
            </div>

            <div className="hidden items-center gap-2 md:flex">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                <input
                  placeholder="Search"
                  className="h-10 w-44 rounded-xl border border-cream-300 bg-white pl-9 pr-3 text-[13px] placeholder:text-ink-400 focus-ring lg:w-56"
                />
              </div>
            </div>

            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={() => setBellOpen((v) => !v)}
                className="relative grid size-10 place-items-center rounded-xl border border-cream-300 bg-white text-plum-700 transition hover:border-plum-200 focus-ring"
                aria-label="Notifications"
              >
                <Bell className="size-4.5" />
                {unreadNotifications > 0 && (
                  <span className="absolute right-2 top-2 size-2 rounded-full bg-gold-500 ring-2 ring-white" />
                )}
              </button>
              {bellOpen && (
                <div className="absolute right-0 top-12 w-[330px] overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-[var(--shadow-lift)] animate-pop">
                  <div className="flex items-center justify-between border-b border-cream-200 px-4 py-3">
                    <p className="text-[13px] font-bold">Notifications</p>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11.5px] font-semibold text-plum-700 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <ul className="max-h-80 divide-y divide-cream-100 overflow-y-auto">
                    {notifList.map((n) => (
                      <li key={n.id} className={cn('px-4 py-3', !n.read && 'bg-gold-50/60')}>
                        <p className="text-[12.5px] font-bold">{n.title}</p>
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500">{n.body}</p>
                        <p className="mt-1 text-[10.5px] text-ink-400">{relativeTime(n.at)}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {walletValue != null ? (
              <div className="hidden items-center gap-2 rounded-xl border border-cream-300 bg-white px-3 py-2 sm:flex">
                <Wallet className="size-4 text-gold-600" />
                <span className="text-[11.5px] font-semibold text-ink-500">Wallet Balance:</span>
                <span className="text-[13px] font-extrabold">{ghs(walletValue)}</span>
              </div>
            ) : (
              <Badge tone="plum" icon={ShieldCheck} className="hidden sm:inline-flex">
                Verified
              </Badge>
            )}
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-7">
          <div className="mx-auto w-full max-w-[1180px] animate-fade">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-cream-300 px-6 py-4 text-center text-[11.5px] text-ink-400">
          StageLink · Music &amp; Entertainment Booking Platform · Ghana Gateway escrow protection
          {walletValue != null && (
            <span className="ml-2 inline-flex items-center gap-1 text-emerald-600">
              <ShieldCheck className="size-3.5" /> PCI-DSS secured
            </span>
          )}
          <Link to="/admin/login" className="ml-3 text-plum-600 hover:underline">
            Administrator
          </Link>
        </footer>
      </div>
    </div>
  )
}
