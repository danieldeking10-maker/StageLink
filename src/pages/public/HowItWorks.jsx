import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Headphones,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Repeat,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { Avatar, Badge, Button, Card, SectionCard, Stars } from '@/components/ui'
import { CategoryIcon } from '@/components/feature/CategoryIcon'
import { categories, platform, testimonials } from '@/data/mock'
import { cn } from '@/lib/utils'

const STEPS = [
  {
    icon: Search,
    title: 'Discover & Browse',
    body: 'Search verified vocalists, live bands, DJs, dancers, MCs and event planners. Filter by category, city, budget, rating and available dates — with upfront pricing on every profile.',
  },
  {
    icon: CalendarDays,
    title: 'Check Availability & Book',
    body: 'Open a provider calendar to see real-time open and blocked dates. Send a booking request with your event date, time, location and requirements — no double-booking possible.',
  },
  {
    icon: CreditCard,
    title: 'Secure Ghana Payments',
    body: 'Pay a deposit (or in full) via Mobile Money (MTN MoMo, Telecel Cash, AT Money) or bank cards through the Ghana Gateway — Paystack / Flutterwave. Funds are held in escrow.',
  },
  {
    icon: BadgeCheck,
    title: 'Confirmed & Protected',
    body: 'Once the provider accepts and the deposit clears, the date is locked in your calendar. Balances, receipts and reminders are tracked automatically.',
  },
  {
    icon: Repeat,
    title: 'Dual-Role Account',
    body: 'Every member can be both a Client and a Service Provider. Switch between dashboards with one toggle — no second sign-up, no duplicate profiles.',
  },
  {
    icon: Star,
    title: 'Rate & Get Verified',
    body: 'After the performance, eligible clients leave verified ratings and reviews. Providers who pass administrative review earn a verified badge.',
  },
]

const PROVIDER_REQUIREMENTS = [
  'Full name or business name',
  'Contact information',
  'Type of service offered',
  'Description of services and experience',
  'Charges per performance, event or service',
  'Photographs and videos showcasing your talents',
  'Location and availability',
  'Other relevant information',
]

const CLIENT_FEATURES = [
  'Search professionals by service category',
  'Compare service charges side by side',
  'Check live availability calendars',
  'Send booking requests & pay deposits',
  'Message providers directly',
  'Cancel where permitted & request refunds',
  'Rate and review completed bookings',
]

const PROVIDER_FEATURES = [
  'Personal provider dashboard',
  'Upload photos & performance videos',
  'Set charges per performance or event',
  'Manage available & unavailable dates',
  'Receive, accept or decline booking requests',
  'Track earnings, payouts & booking history',
  'Earn a verification badge after review',
]

const FAQS = [
  {
    q: 'Can I be a service provider and book other professionals?',
    a: 'Yes. StageLink is a two-way marketplace. One account lets you advertise your own services and also book other entertainers. Switch between your client and provider dashboards at any time.',
  },
  {
    q: 'What information must providers submit?',
    a: 'During registration providers supply their name or business name, contact details, service type, description and experience, charges, photos and videos, and their location and availability.',
  },
  {
    q: 'When does my profile go live?',
    a: 'All submitted information is reviewed and approved by an administrator before the profile becomes publicly available. Approved providers also receive a verification badge.',
  },
  {
    q: 'Which payment methods are supported in Ghana?',
    a: 'Mobile Money (MTN MoMo, Telecel Cash, AT Money) and bank cards (Visa, Mastercard, gh-link). Payments run through the Ghana Gateway — Paystack / Flutterwave — and are held in escrow.',
  },
  {
    q: 'How are double bookings prevented?',
    a: 'When a booking is confirmed the date is automatically blocked on the provider calendar, and conflicting requests for the same slot are rejected.',
  },
]

export default function HowItWorks() {
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <div>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden brand-gradient">
        <svg className="pointer-events-none absolute inset-0 size-full opacity-25" viewBox="0 0 1200 420" fill="none" aria-hidden="true">
          {[0, 42, 84, 126].map((o, i) => (
            <path
              key={o}
              d={`M-40 ${360 - o} C 260 ${180 - o}, 620 ${400 - o}, 1240 ${150 - o}`}
              stroke="#e8ce86"
              strokeOpacity={0.5 - i * 0.09}
              strokeWidth="1.2"
            />
          ))}
          {[...Array(38)].map((_, i) => (
            <circle key={i} cx={(i * 151) % 1200} cy={30 + ((i * 83) % 340)} r={1 + (i % 3) * 0.7} fill="#e8ce86" fillOpacity={0.55 - (i % 4) * 0.11} />
          ))}
        </svg>

        <div className="relative mx-auto w-full max-w-[1100px] px-4 py-16 text-center sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-200">
            <Sparkles className="size-3.5" /> Two-way entertainment marketplace
          </span>
          <h1 className="mt-6 font-display text-[38px] font-extrabold leading-[1.03] tracking-[-0.03em] text-white sm:text-[52px]">
            How <span className="gold-text">StageLink</span> Works
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[14.5px] leading-relaxed text-plum-100/80">
            A complete guide to discovering, booking and managing entertainment professionals across Ghana — and to
            advertising your own talent.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            <Button size="lg" to="/register" icon={ArrowRight}>
              Create your free account
            </Button>
            <Button
              variant="outline"
              size="lg"
              to="/explore"
              className="border-white/25 bg-white/5 text-white hover:bg-white/10"
            >
              Browse professionals
            </Button>
          </div>
        </div>
      </section>

      {/* ============================== STEPS ============================== */}
      <section className="mx-auto w-full max-w-[1100px] px-4 py-14 sm:px-6">
        <div className="text-center">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">The journey</p>
          <h2 className="mt-1 font-display text-[26px] font-extrabold tracking-tight sm:text-[30px]">
            From discovery to a five-star performance
          </h2>
        </div>

        <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <Card key={s.title} as="li" className="relative flex flex-col">
              <span className="absolute right-5 top-4 font-display text-[34px] font-extrabold leading-none text-cream-200">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="grid size-11 place-items-center rounded-2xl bg-plum-50 text-plum-700">
                <s.icon className="size-5" strokeWidth={2.1} />
              </span>
              <h3 className="mt-4 text-[15px] font-bold">{s.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-500">{s.body}</p>
            </Card>
          ))}
        </ol>
      </section>

      {/* ============================ DUAL ROLE ============================ */}
      <section className="border-y border-cream-300 texture-paper">
        <div className="mx-auto grid w-full max-w-[1100px] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <div>
            <Badge tone="gold" icon={Repeat}>
              Dual-role account
            </Badge>
            <h2 className="mt-4 font-display text-[28px] font-extrabold leading-tight tracking-tight">
              One login. Two dashboards. <span className="gold-text">Endless opportunity.</span>
            </h2>
            <p className="mt-4 text-[13.5px] leading-relaxed text-ink-600">
              Operate as both a Service Provider and a Client under one single account. A vocalist can hire a horn
              section for a gig; an event planner can book a band for their client — all from the same profile.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 rounded-xl border border-cream-300 bg-white px-3.5 py-3">
                <Users className="size-4 text-plum-700" />
                <span className="text-[12.5px] font-semibold">Switch dashboards instantly</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-cream-300 bg-white px-3.5 py-3">
                <MessageCircle className="size-4 text-plum-700" />
                <span className="text-[12.5px] font-semibold">One unified inbox</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-cream-300 bg-white px-3.5 py-3">
                <CreditCard className="size-4 text-plum-700" />
                <span className="text-[12.5px] font-semibold">Earn payouts & pay deposits</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-cream-300 bg-white px-3.5 py-3">
                <Star className="size-4 text-plum-700" />
                <span className="text-[12.5px] font-semibold">Rate & be rated</span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-plum-200 bg-plum-50">
              <span className="grid size-10 place-items-center rounded-xl bg-plum-800 text-gold-200">
                <Sparkles className="size-5" />
              </span>
              <p className="mt-3 text-[14px] font-bold">As a Service Provider</p>
              <ul className="mt-2.5 space-y-1.5">
                {PROVIDER_FEATURES.slice(0, 4).map((f) => (
                  <li key={f} className="flex items-start gap-1.5 text-[12px] text-ink-600">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-gold-600" /> {f}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="border-gold-200 bg-gold-50 sm:mt-8">
              <span className="grid size-10 place-items-center rounded-xl bg-white text-plum-700 shadow-[var(--shadow-soft)]">
                <Users className="size-5" />
              </span>
              <p className="mt-3 text-[14px] font-bold">As a Client</p>
              <ul className="mt-2.5 space-y-1.5">
                {CLIENT_FEATURES.slice(0, 4).map((f) => (
                  <li key={f} className="flex items-start gap-1.5 text-[12px] text-ink-600">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-gold-600" /> {f}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* ======================= FOR CLIENTS / PROVIDERS ======================= */}
      <section className="mx-auto w-full max-w-[1100px] px-4 py-14 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-2">
          <SectionCard title="For clients & event organisers" subtitle="Find and hire the right act, stress-free" icon={Users}>
            <ul className="space-y-2.5">
              {CLIENT_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[13px] text-ink-700">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" /> {f}
                </li>
              ))}
            </ul>
            <Button className="mt-5" to="/explore" icon={Search}>
              Start exploring professionals
            </Button>
          </SectionCard>

          <SectionCard title="For entertainment professionals" subtitle="Turn your talent into a booking calendar" icon={Sparkles}>
            <ul className="space-y-2.5">
              {PROVIDER_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[13px] text-ink-700">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" /> {f}
                </li>
              ))}
            </ul>
            <Button className="mt-5" to="/register" state={{ role: 'provider' }} icon={ArrowRight}>
              Register as a provider
            </Button>
          </SectionCard>
        </div>
      </section>

      {/* ====================== PROVIDER REQUIREMENTS ====================== */}
      <section className="border-y border-cream-300 texture-paper">
        <div className="mx-auto grid w-full max-w-[1100px] gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">Provider checklist</p>
            <h2 className="mt-1 font-display text-[26px] font-extrabold tracking-tight">
              Information required from service providers
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-ink-600">
              Complete all eight items to submit your profile. Our administrators review every application before it
              becomes publicly available.
            </p>
            <div className="mt-6 rounded-2xl border border-gold-200 bg-gold-50 p-4">
              <p className="flex items-start gap-2 text-[12.5px] font-semibold text-gold-900">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                All submitted information must be reviewed and approved by an administrator before the profile becomes
                publicly available.
              </p>
            </div>
            <Button className="mt-6" to="/register" state={{ role: 'provider' }} icon={Sparkles}>
              Begin provider registration
            </Button>
          </div>

          <Card className="p-0">
            <ol className="divide-y divide-cream-200">
              {PROVIDER_REQUIREMENTS.map((r, i) => (
                <li key={r} className="flex items-center gap-3.5 px-5 py-3.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-plum-800 text-[12px] font-bold text-gold-200">
                    {i + 1}
                  </span>
                  <span className="text-[13.5px] font-medium text-ink-800">{r}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </section>

      {/* ============================ CATEGORIES ============================ */}
      <section className="mx-auto w-full max-w-[1100px] px-4 py-14 sm:px-6">
        <div className="text-center">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">Service categories</p>
          <h2 className="mt-1 font-display text-[26px] font-extrabold tracking-tight sm:text-[30px]">
            What you can book on StageLink
          </h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.key}
              to={`/explore?category=${encodeURIComponent(c.label)}`}
              className="group relative overflow-hidden rounded-2xl border border-cream-300 bg-white p-5 transition hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-[var(--shadow-lift)]"
            >
              <span className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-80', c.accent)} />
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-plum-50 text-plum-700 transition group-hover:bg-gold-50 group-hover:text-gold-700">
                  <CategoryIcon name={c.icon} className="size-5" strokeWidth={2} />
                </span>
                <Badge tone="grey">{c.count} providers</Badge>
              </div>
              <h3 className="mt-4 text-[15px] font-bold">{c.label}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ======================= PAYMENTS & SECURITY ======================= */}
      <section className="border-y border-cream-300 texture-paper">
        <div className="mx-auto w-full max-w-[1100px] px-4 py-14 sm:px-6">
          <div className="text-center">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">Trust & safety</p>
            <h2 className="mt-1 font-display text-[26px] font-extrabold tracking-tight sm:text-[30px]">
              Secure by design
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-[13.5px] text-ink-500">
              Payments, identity and access are protected end-to-end on Ghana&apos;s entertainment marketplace.
            </p>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Lock, title: 'Escrow payments', body: 'Deposits held by the Ghana Gateway and released after delivery.' },
              { icon: ShieldCheck, title: 'Encrypted & private', body: 'Passwords hashed and sensitive data encrypted at rest.' },
              { icon: BadgeCheck, title: 'Admin-verified profiles', body: 'Every provider is reviewed and approved before listing.' },
              { icon: Clock, title: 'No double bookings', body: 'Confirmed dates are automatically blocked in the calendar.' },
            ].map((f) => (
              <Card key={f.title}>
                <span className="grid size-10 place-items-center rounded-xl bg-plum-50 text-plum-700">
                  <f.icon className="size-5" strokeWidth={2.1} />
                </span>
                <p className="mt-3.5 text-[13.5px] font-bold">{f.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-500">{f.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== TESTIMONIALS ============================== */}
      <section className="mx-auto w-full max-w-[1100px] px-4 py-14 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-3">
          {testimonials.map((t) => (
            <Card key={t.id} className="flex flex-col">
              <div className="flex items-center gap-3">
                <Avatar src={t.avatar} name={t.name} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold">{t.name}</p>
                  <p className="truncate text-[11.5px] text-ink-500">{t.role}</p>
                </div>
                <Stars value={t.rating} className="ml-auto" />
              </div>
              <p className="mt-4 flex-1 text-[13.5px] leading-relaxed text-ink-700">“{t.quote}”</p>
            </Card>
          ))}
        </div>
      </section>

      {/* =============================== FAQ =============================== */}
      <section className="border-t border-cream-300 texture-paper">
        <div className="mx-auto w-full max-w-[820px] px-4 py-14 sm:px-6">
          <div className="text-center">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">Questions</p>
            <h2 className="mt-1 font-display text-[26px] font-extrabold tracking-tight">Frequently asked questions</h2>
          </div>
          <div className="mt-8 space-y-3">
            {FAQS.map((f, i) => {
              const open = openFaq === i
              return (
                <div key={f.q} className="overflow-hidden rounded-2xl border border-cream-300 bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-ring"
                  >
                    <span className="text-[13.5px] font-bold">{f.q}</span>
                    <span className={cn('grid size-6 shrink-0 place-items-center rounded-lg bg-cream-100 text-[16px] text-ink-500 transition', open && 'rotate-45 bg-plum-800 text-gold-100')}>
                      +
                    </span>
                  </button>
                  {open && (
                    <p className="border-t border-cream-200 px-5 py-4 text-[13px] leading-relaxed text-ink-600">{f.a}</p>
                  )}
                </div>
              )
            })}
          </div>

          <SectionCard
            className="mt-8"
            title="Still need help?"
            subtitle="Our support team responds within one business day"
            icon={Headphones}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: Phone, label: 'Support line', value: platform.supportPhone, href: `tel:${platform.supportPhone.replace(/\s/g, '')}` },
                { icon: MessageCircle, label: 'WhatsApp', value: platform.whatsapp, href: `https://wa.me/${platform.whatsapp.replace(/\D/g, '')}` },
                { icon: Mail, label: 'Email', value: platform.supportEmail, href: `mailto:${platform.supportEmail}` },
              ].map((c) => (
                <a key={c.label} href={c.href} className="rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-3 transition hover:border-gold-300">
                  <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-ink-400">
                    <c.icon className="size-3.5" /> {c.label}
                  </span>
                  <span className="mt-1 block text-[12.5px] font-bold text-ink-900">{c.value}</span>
                </a>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-[11.5px] text-ink-500">
              <MapPin className="size-3.5" /> {platform.address}
            </p>
          </SectionCard>
        </div>
      </section>

      {/* =============================== CTA =============================== */}
      <section className="mx-auto w-full max-w-[1100px] px-4 py-14 sm:px-6">
        <Card className="relative overflow-hidden border-plum-700 brand-gradient p-8 text-center sm:p-10">
          <svg className="pointer-events-none absolute -right-12 -top-12 size-72 opacity-25" viewBox="0 0 240 240" fill="none">
            {[0, 30, 60, 90].map((o) => (
              <path key={o} d={`M-20 ${200 - o} C 60 ${120 - o}, 140 ${230 - o}, 260 ${90 - o}`} stroke="#e8ce86" strokeOpacity="0.5" strokeWidth="1.1" />
            ))}
          </svg>
          <Badge tone="dark" icon={ClipboardList}>
            Get started
          </Badge>
          <h2 className="relative mt-4 font-display text-[26px] font-extrabold leading-tight tracking-tight text-white sm:text-[30px]">
            Ready to take the stage or book talent?
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-[13.5px] leading-relaxed text-plum-100/80">
            Join over 1,400 entertainment professionals and thousands of organisers already using StageLink across
            Ghana.
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-2.5">
            <Button size="lg" to="/register" icon={ArrowRight}>
              Create your account
            </Button>
            <Button
              variant="outline"
              size="lg"
              to="/explore"
              className="border-white/25 bg-white/5 text-white hover:bg-white/10"
            >
              Explore professionals
            </Button>
          </div>
        </Card>
      </section>
    </div>
  )
}
