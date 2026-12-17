import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Mail,
  Menu,
  LogOut,
  Settings,
  ShieldCheck,
  Ticket,
  Wallet,
  X,
  ArrowLeftRight,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Avatar, Button, Badge } from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn, relativeTime, ghs } from '@/lib/utils'
import { platform } from '@/data/mock'

const NAV_LINKS = [
  { label: 'Explore Talent', to: '/explore' },
  { label: 'Categories', to: '/explore?view=categories' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'My Bookings', to: '/client/bookings' },
  { label: 'Messages', to: '/client/messages' },
]

export function SiteLayout() {
  const {
    signedIn,
    signOut,
    toggleRole,
    client,
    notifList,
    unreadNotifications,
    markAllNotificationsRead,
    unreadMessages,
    wallet,
  } = useApp()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)

  const bellRef = useClickOutside(() => setBellOpen(false), bellOpen)
  const userRef = useClickOutside(() => setUserOpen(false), userOpen)

  return (
    <div className="min-h-screen canvas-texture flex flex-col">
      <header className="sticky top-0 z-40 border-b border-plum-900/40 brand-gradient">
        <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center gap-4 px-4 sm:px-6">
          <Link to="/" className="shrink-0 focus-ring rounded-lg">
            <Logo size="sm" />
          </Link>

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-[13px] font-semibold transition',
                    isActive ? 'bg-white/10 text-gold-200' : 'text-plum-100/80 hover:bg-white/5 hover:text-white',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              icon={ArrowLeftRight}
              className="hidden sm:inline-flex"
              onClick={() => {
                if (!signedIn) return navigate('/login', { state: { role: 'provider' } })
                toggleRole()
                return navigate('/provider')
              }}
            >
              Switch to Provider
            </Button>

            {signedIn ? (
              <>
                <div className="relative" ref={bellRef}>
                  <button
                    type="button"
                    onClick={() => setBellOpen((v) => !v)}
                    className="relative grid size-9 place-items-center rounded-full text-plum-100 transition hover:bg-white/10 focus-ring"
                    aria-label="Notifications"
                  >
                    <Bell className="size-5" />
                    {unreadNotifications > 0 && (
                      <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-gold-400 ring-2 ring-plum-800" />
                    )}
                  </button>
                  {bellOpen && (
                    <div className="absolute right-0 top-11 w-80 overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-[var(--shadow-lift)] animate-pop">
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
                      <ul className="max-h-72 divide-y divide-cream-100 overflow-y-auto">
                        {notifList.slice(0, 5).map((n) => (
                          <li key={n.id} className={cn('px-4 py-3', !n.read && 'bg-gold-50/60')}>
                            <p className="text-[12.5px] font-bold text-ink-900">{n.title}</p>
                            <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500">{n.body}</p>
                            <p className="mt-1 text-[10.5px] text-ink-400">{relativeTime(n.at)}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <Link
                  to="/client/messages"
                  className="relative hidden size-9 place-items-center rounded-full text-plum-100 transition hover:bg-white/10 focus-ring sm:grid"
                  aria-label="Messages"
                >
                  <Mail className="size-5" />
                  {unreadMessages > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 grid size-4.5 min-w-[18px] place-items-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-plum-950">
                      {unreadMessages}
                    </span>
                  )}
                </Link>

                <div className="relative" ref={userRef}>
                  <button
                    type="button"
                    onClick={() => setUserOpen((v) => !v)}
                    className="flex items-center gap-2 rounded-full p-0.5 transition hover:bg-white/10 focus-ring"
                  >
                    <Avatar src={client.avatar} name={client.name} size="sm" />
                    <ChevronDown className="hidden size-4 text-plum-100 sm:block" />
                  </button>
                  {userOpen && (
                    <div className="absolute right-0 top-12 w-64 overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-[var(--shadow-lift)] animate-pop">
                      <div className="border-b border-cream-200 px-4 py-3">
                        <p className="truncate text-[13.5px] font-bold">{client.name}</p>
                        <p className="truncate text-[11.5px] text-ink-500">{client.email}</p>
                      </div>
                      <div className="border-b border-cream-200 px-4 py-3">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-500">
                            <Wallet className="size-3.5" /> Wallet balance
                          </span>
                          <span className="text-[13px] font-extrabold text-ink-900">{ghs(wallet.balance)}</span>
                        </div>
                      </div>
                      <div className="p-1.5">
                        {[
                          { label: 'Client dashboard', to: '/client', icon: Ticket },
                          { label: 'Provider dashboard', to: '/provider', icon: ArrowLeftRight },
                          { label: 'Profile settings', to: '/client/profile', icon: Settings },
                          { label: 'Admin console', to: '/admin', icon: ShieldCheck },
                        ].map((item) => (
                          <Link
                            key={item.label}
                            to={item.to}
                            onClick={() => setUserOpen(false)}
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium text-ink-700 transition hover:bg-cream-100"
                          >
                            <item.icon className="size-4 text-plum-600" />
                            {item.label}
                          </Link>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setUserOpen(false)
                            signOut()
                            navigate('/')
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium text-rose-600 transition hover:bg-rose-50"
                        >
                          <LogOut className="size-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" to="/login" className="text-plum-100 hover:bg-white/10">
                  Sign In
                </Button>
                <Button variant="primary" size="sm" to="/register">
                  Sign Up
                </Button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="grid size-9 place-items-center rounded-full text-plum-100 transition hover:bg-white/10 focus-ring lg:hidden"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-white/10 bg-plum-900/95 px-4 py-3 lg:hidden animate-fade">
            <nav className="grid gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[13.5px] font-semibold text-plum-100 hover:bg-white/10"
                >
                  {link.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  toggleRole()
                  navigate('/provider')
                }}
                className="rounded-lg px-3 py-2.5 text-left text-[13.5px] font-semibold text-gold-200 hover:bg-white/10"
              >
                Switch to Provider
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <SiteFooter />
    </div>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-plum-800/40 brand-gradient text-plum-100">
      <div className="mx-auto grid w-full max-w-[1320px] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo size="md" />
          <p className="mt-4 max-w-xs text-[12.5px] leading-relaxed text-plum-200/80">
            Ghana&apos;s two-way marketplace for discovering, comparing and booking verified entertainment
            professionals — safely and in one place.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="dark">Ghana Gateway</Badge>
            <Badge tone="dark">Escrow Protected</Badge>
          </div>
        </div>

        <div>
          <h4 className="text-[12px] font-bold uppercase tracking-[0.16em] text-gold-300">Marketplace</h4>
          <ul className="mt-3 space-y-2 text-[12.5px] text-plum-200/85">
            <li><Link to="/explore" className="hover:text-gold-200">Explore talent</Link></li>
            <li><Link to="/explore?view=categories" className="hover:text-gold-200">Service categories</Link></li>
            <li><Link to="/how-it-works" className="hover:text-gold-200">How it works</Link></li>
            <li><Link to="/register" className="hover:text-gold-200">Become a provider</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[12px] font-bold uppercase tracking-[0.16em] text-gold-300">Account</h4>
          <ul className="mt-3 space-y-2 text-[12.5px] text-plum-200/85">
            <li><Link to="/login" className="hover:text-gold-200">Sign in</Link></li>
            <li><Link to="/client/bookings" className="hover:text-gold-200">My bookings</Link></li>
            <li><Link to="/client/payments" className="hover:text-gold-200">Payments &amp; receipts</Link></li>
            <li><Link to="/client/support" className="hover:text-gold-200">Help &amp; disputes</Link></li>
            <li><Link to="/admin/login" className="hover:text-gold-200">Administrator login</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[12px] font-bold uppercase tracking-[0.16em] text-gold-300">Customer support</h4>
          <ul className="mt-3 space-y-2 text-[12.5px] text-plum-200/85">
            <li>{platform.supportPhone}</li>
            <li>{platform.supportEmail}</li>
            <li>WhatsApp {platform.whatsapp}</li>
            <li className="pt-1 text-plum-300/70">{platform.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col items-center justify-between gap-2 px-4 py-4 text-[11.5px] text-plum-300/70 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} StageLink Ghana Ltd. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-3">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Cancellation &amp; Refunds</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
