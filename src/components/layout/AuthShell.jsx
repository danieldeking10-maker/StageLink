import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { useApp } from '@/context/AppContext'
import { platform } from '@/data/mock'
import { cn } from '@/lib/utils'

const ASSURANCES = [
  { icon: ShieldCheck, title: 'Escrow-protected payments', body: 'Deposits are held safely until the performance is delivered.' },
  { icon: BadgeCheck, title: 'Admin-verified providers', body: 'Every professional profile is reviewed before it goes live.' },
  { icon: Lock, title: 'Bank-grade security', body: 'Encrypted credentials, 2FA and role-based access control.' },
]

/**
 * Split-screen shell for authentication screens: brand story on the plum panel,
 * the form on the cream panel.
 */
export function AuthShell({ title, subtitle, children, footer, side = 'client' }) {
  const { providerAccount } = useApp()
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1.05fr_1fr]">
      {/* ---------- Brand panel ---------- */}
      <section className="relative hidden overflow-hidden brand-gradient px-10 py-12 lg:flex lg:flex-col">
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 opacity-30"
          viewBox="0 0 600 260"
          fill="none"
          aria-hidden="true"
        >
          {[0, 34, 68, 102, 136].map((o, i) => (
            <path
              key={o}
              d={`M-20 ${220 - o} C 140 ${130 - o}, 300 ${260 - o}, 640 ${120 - o}`}
              stroke="#e8ce86"
              strokeOpacity={0.45 - i * 0.07}
              strokeWidth="1.2"
            />
          ))}
          {[...Array(34)].map((_, i) => (
            <circle
              key={i}
              cx={(i * 71) % 600}
              cy={30 + ((i * 91) % 200)}
              r={0.9 + (i % 3) * 0.6}
              fill="#e8ce86"
              fillOpacity={0.55 - (i % 4) * 0.11}
            />
          ))}
        </svg>

        <div className="relative">
          <Logo size="lg" />
        </div>

        <div className="relative mt-16 max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-white/5 px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-200">
            <Sparkles className="size-3.5" /> Two-way marketplace
          </span>
          <h2 className="mt-5 font-display text-[34px] font-extrabold leading-[1.1] tracking-tight text-white">
            One account to <span className="gold-text">book</span> or to be{' '}
            <span className="gold-text">booked</span>.
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-plum-100/80">
            StageLink connects Ghana&apos;s entertainment professionals with the clients and organisers who need
            them — with verified profiles, live availability calendars and secure Ghana Gateway payments.
          </p>

          <ul className="mt-9 space-y-4">
            {ASSURANCES.map((a) => (
              <li key={a.title} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-gold-400/25 bg-white/[0.07] text-gold-300">
                  <a.icon className="size-4" strokeWidth={2.2} />
                </span>
                <span>
                  <span className="block text-[13.5px] font-bold text-white">{a.title}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-relaxed text-plum-100/70">{a.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-auto grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
          {[
            { label: 'Verified providers', value: '1,428' },
            { label: 'Bookings completed', value: '2,564' },
            { label: 'Average rating', value: '4.9 / 5' },
          ].map((s) => (
            <div key={s.label}>
              <p className="font-display text-[20px] font-extrabold text-gold-300">{s.value}</p>
              <p className="text-[11px] text-plum-200/70">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Form panel ---------- */}
      <section className="flex flex-col justify-center canvas-texture px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-[440px] animate-rise">
          <div className="lg:hidden">
            <Logo variant="dark" size="md" />
          </div>

          <h1 className="mt-6 font-display text-[26px] font-extrabold tracking-tight lg:mt-0">{title}</h1>
          {subtitle && <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-500">{subtitle}</p>}

          <div className="mt-7">{children}</div>

          {footer && <div className="mt-6 text-[13px] text-ink-600">{footer}</div>}

          {side === 'client' && (
            <div className="mt-9 hidden items-center gap-3 rounded-2xl border border-cream-300 bg-white p-3.5 lg:flex">
              {!imgFailed ? (
                <img
                  src={providerAccount?.avatar}
                  alt=""
                  onError={() => setImgFailed(true)}
                  className="size-10 rounded-full object-cover"
                />
              ) : (
                <span className="grid size-10 place-items-center rounded-full bg-plum-800 text-[12px] font-bold text-gold-200">
                  HK
                </span>
              )}
              <p className="text-[12px] leading-relaxed text-ink-500">
                Trusted by <span className="font-bold text-ink-800">1,400+</span> entertainers and organisers across
                Ghana. Need help? Call {platform.supportPhone}.
              </p>
            </div>
          )}

          <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-ink-400">
            <Link to="/how-it-works" className="hover:text-plum-700">
              How it works
            </Link>
            <span>·</span>
            <Link to="/admin/login" className="hover:text-plum-700">
              Administrator login
            </Link>
            <span>·</span>
            <a href={`mailto:${platform.supportEmail}`} className="inline-flex items-center gap-1 hover:text-plum-700">
              <Mail className="size-3.5" /> {platform.supportEmail}
            </a>
          </p>
        </div>
      </section>
    </div>
  )
}

export function AuthDivider({ label = 'or continue with' }) {
  return (
    <div className={cn('flex items-center gap-3')}>
      <span className="h-px flex-1 bg-cream-300" />
      <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-400">{label}</span>
      <span className="h-px flex-1 bg-cream-300" />
    </div>
  )
}
