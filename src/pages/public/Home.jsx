import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
  Mic2,
  Phone,
  Play,
  Quote,
  Repeat,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react'
import { Avatar, Badge, Button, Card, SectionCard, Stars } from '@/components/ui'
import { CategoryIcon } from '@/components/feature/CategoryIcon'
import { ProviderCard } from '@/components/feature/ProviderCard'
import { categories, featuredProviders, platform, providers, testimonials } from '@/data/mock'
import { EVENT_TYPES, GH_CITIES } from '@/lib/constants'
import { cn, ghsShort } from '@/lib/utils'

const WORKFLOW = [
  {
    icon: Search,
    title: 'Discover & Browse',
    body: 'Browse verified vocalists, live bands, DJs, dancers and MCs with upfront pricing.',
  },
  {
    icon: CalendarDays,
    title: 'Check Availability & Book',
    body: 'View real-time calendars, check open dates and send instant booking requests without double-booking.',
  },
  {
    icon: CreditCard,
    title: 'Secure Ghana Payments',
    body: 'Safe deposits & balances via Mobile Money (MTN MoMo, Telecel Cash, AT Money) and bank cards.',
  },
  {
    icon: Repeat,
    title: 'Dual-Role Account',
    body: 'Operate as both a Service Provider and a Client under one single account with an easy dashboard toggle.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified & Rated',
    body: 'Check verified client reviews, performance videos and official admin verification badges.',
  },
]

export default function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('Accra')
  const [eventType, setEventType] = useState('')
  const [category, setCategory] = useState('')

  const recentProviders = useMemo(
    () => [...providers].filter((p) => p.status === 'approved').slice(4, 8),
    [],
  )

  const popularServices = useMemo(
    () => [
      { label: 'Live wedding bands', count: 268, from: 4500, icon: Mic2 },
      { label: 'Corporate event DJs', count: 331, from: 2800, icon: Headphones },
      { label: 'Traditional dance troupes', count: 214, from: 1900, icon: Sparkles },
      { label: 'Professional MCs & hosts', count: 187, from: 2500, icon: ClipboardList },
      { label: 'Full event planning', count: 156, from: 6000, icon: CalendarDays },
      { label: 'Instrumentalists & horn sections', count: 92, from: 1800, icon: Mic2 },
    ],
    [],
  )

  function runSearch(e) {
    e?.preventDefault()
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (city) params.set('city', city)
    if (eventType) params.set('event', eventType)
    if (category) params.set('category', category)
    navigate(`/explore?${params.toString()}`)
  }

  return (
    <div>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden brand-gradient">
        <svg className="pointer-events-none absolute inset-0 size-full opacity-25" viewBox="0 0 1200 560" fill="none" aria-hidden="true">
          {[0, 46, 92, 138, 184].map((o, i) => (
            <path
              key={o}
              d={`M-40 ${470 - o} C 260 ${250 - o}, 620 ${540 - o}, 1240 ${210 - o}`}
              stroke="#e8ce86"
              strokeOpacity={0.5 - i * 0.08}
              strokeWidth="1.2"
            />
          ))}
          {[...Array(46)].map((_, i) => (
            <circle
              key={i}
              cx={(i * 137) % 1200}
              cy={30 + ((i * 89) % 480)}
              r={1 + (i % 3) * 0.7}
              fill="#e8ce86"
              fillOpacity={0.6 - (i % 4) * 0.12}
            />
          ))}
        </svg>

        <div className="relative mx-auto grid w-full max-w-[1320px] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
          {/* Left — brand story */}
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-200">
              <Star className="size-3.5 fill-gold-300 text-gold-300" />
              {platform.stats.rating}/5 · {platform.stats.bookings.toLocaleString()}+ bookings in Ghana
            </span>

            <h1 className="mt-6 font-display text-[46px] font-extrabold leading-[0.98] tracking-[-0.04em] text-white sm:text-[62px] lg:text-[68px]">
              <span className="gold-text">Stage</span>Link
            </h1>
            <span className="mt-4 block h-[3px] w-40 hairline" />

            <p className="mt-6 max-w-xl font-display text-[22px] font-bold leading-snug text-white sm:text-[26px]">
              Connecting Talent with Unforgettable Events.
            </p>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-plum-100/80">
              The all-in-one entertainment booking marketplace. Discover, hire, and manage top performers — or
              showcase your talent across Ghana.
            </p>

            {/* search */}
            <form
              onSubmit={runSearch}
              className="mt-8 rounded-2xl border border-white/12 bg-white/[0.07] p-2 backdrop-blur-md"
            >
              <div className="grid gap-2 lg:grid-cols-[1.6fr_1fr_auto]">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search performers, bands, DJs, event planners…"
                    className="h-12 w-full rounded-xl border-0 bg-white pl-10 pr-3 text-[13.5px] text-ink-900 placeholder:text-ink-400 focus-ring"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 lg:grid-cols-2">
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-12 w-full appearance-none rounded-xl border-0 bg-white pl-9 pr-7 text-[13px] font-medium text-ink-800 focus-ring"
                    >
                      <option value="">All locations</option>
                      {GH_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="h-12 w-full appearance-none rounded-xl border-0 bg-white pl-9 pr-7 text-[13px] font-medium text-ink-800 focus-ring"
                    >
                      <option value="">Event type</option>
                      {EVENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <Button type="submit" size="lg" icon={Search} className="h-12">
                  Explore Services
                </Button>
              </div>
              <div className="relative mt-2 lg:max-w-[46%]">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border-0 bg-white px-3 text-[13px] font-medium text-ink-800 focus-ring"
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c.key} value={c.label}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                size="md"
                icon={Sparkles}
                onClick={() => navigate('/register', { state: { role: 'provider' } })}
              >
                Join as Provider
              </Button>
              <Button variant="outline" size="md" to="/explore" className="border-white/25 bg-white/5 text-white hover:bg-white/10">
                Book Talent
              </Button>
              <Button variant="link" to="/how-it-works" className="text-gold-200 hover:text-gold-100">
                Learn More <ArrowRight className="size-3.5" />
              </Button>
            </div>

            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] text-plum-200/70">
              {['Singers', 'Bands', 'DJs', 'Dancers', 'Event Planners', 'MCs'].map((t) => (
                <span key={t} className="after:ml-3 after:text-plum-400/50 after:content-['·'] last:after:content-['']">
                  {t}
                </span>
              ))}
            </p>
          </div>

          {/* Right — how it works panel */}
          <div className="animate-fade">
            <div className="rounded-3xl border border-cream-300 bg-cream-50 p-5 shadow-[var(--shadow-lift)] sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-[21px] font-extrabold tracking-tight">How StageLink Works</h2>
                  <p className="mt-0.5 text-[12.5px] text-ink-500">A Two-Way Entertainment Marketplace</p>
                </div>
                <Badge tone="gold" icon={BadgeCheck}>
                  Verified
                </Badge>
              </div>

              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {WORKFLOW.slice(0, 3).map((s) => (
                  <div key={s.title} className="rounded-2xl border border-cream-300 bg-white p-3.5 transition hover:border-gold-300 hover:shadow-[var(--shadow-soft)]">
                    <span className="grid size-8 place-items-center rounded-xl bg-plum-50 text-plum-700">
                      <s.icon className="size-4" strokeWidth={2.2} />
                    </span>
                    <p className="mt-2.5 text-[12.5px] font-bold">{s.title}</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-ink-500">{s.body}</p>
                  </div>
                ))}
                <div className="grid gap-2.5">
                  {WORKFLOW.slice(3).map((s) => (
                    <div key={s.title} className="rounded-2xl border border-cream-300 bg-white p-3.5 transition hover:border-gold-300 hover:shadow-[var(--shadow-soft)]">
                      <div className="flex items-start gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-gold-50 text-gold-700">
                          <s.icon className="size-4" strokeWidth={2.2} />
                        </span>
                        <div>
                          <p className="text-[12.5px] font-bold">{s.title}</p>
                          <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500">{s.body}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-cream-300 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-bold">Featured Top-Rated Providers</p>
                  <Link to="/explore" className="text-[11.5px] font-semibold text-plum-700 hover:underline">
                    View all
                  </Link>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  {featuredProviders.slice(0, 3).map((p) => (
                    <Link
                      key={p.id}
                      to={`/providers/${p.slug}`}
                      className="group overflow-hidden rounded-xl border border-cream-300 bg-cream-50 transition hover:border-gold-300"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <img
                          src={p.cover}
                          alt={p.name}
                          loading="lazy"
                          className="size-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-plum-950/60 to-transparent" />
                      </div>
                      <div className="p-2">
                        <p className="truncate text-[11.5px] font-bold">{p.name}</p>
                        <p className="truncate text-[10.5px] text-ink-500">{p.serviceType.split(' ')[0]}</p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[10.5px] font-bold">
                          <Star className="size-3 fill-gold-500 text-gold-500" />
                          {p.rating.toFixed(1)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-cream-300 pt-4">
                <p className="text-[13.5px] font-bold">Ready to take the stage or book talent?</p>
                <Button size="md" to="/register" icon={ArrowRight}>
                  Get Started Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== STATS ============================== */}
      <section className="border-y border-cream-300 texture-paper">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-2 gap-px overflow-hidden px-4 py-8 sm:px-6 lg:grid-cols-5">
          {[
            { label: 'Verified professionals', value: platform.stats.providers.toLocaleString(), icon: BadgeCheck },
            { label: 'Events booked', value: platform.stats.bookings.toLocaleString(), icon: CalendarDays },
            { label: 'Cities covered', value: `${platform.stats.cities}+`, icon: MapPin },
            { label: 'Service categories', value: platform.stats.categories, icon: ClipboardList },
            { label: 'Average client rating', value: `${platform.stats.rating} / 5`, icon: Star },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3 px-2 py-2">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-plum-700 shadow-[var(--shadow-soft)]">
                <s.icon className="size-4.5" strokeWidth={2.1} />
              </span>
              <span>
                <span className="block font-display text-[19px] font-extrabold leading-none">{s.value}</span>
                <span className="mt-1 block text-[11.5px] text-ink-500">{s.label}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ============================ CATEGORIES ============================ */}
      <section className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">Browse by category</p>
            <h2 className="mt-1 font-display text-[26px] font-extrabold tracking-tight sm:text-[30px]">
              Every kind of entertainment professional
            </h2>
            <p className="mt-1.5 max-w-2xl text-[13.5px] text-ink-500">
              From solo vocalists to full production crews — filter by category, city, budget and available dates.
            </p>
          </div>
          <Button variant="outline" to="/explore?view=categories" icon={ArrowRight}>
            All categories
          </Button>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.key}
              to={`/explore?category=${encodeURIComponent(c.label)}`}
              className="group relative overflow-hidden rounded-2xl border border-cream-300 bg-white p-5 transition hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-[var(--shadow-lift)]"
            >
              <span className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-80', c.accent)} />
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-plum-50 text-plum-700 transition group-hover:bg-gold-50 group-hover:text-gold-700">
                  <CategoryIcon name={c.icon} className="size-5.5" strokeWidth={2} />
                </span>
                <Badge tone="grey">{c.count} providers</Badge>
              </div>
              <h3 className="mt-4 text-[15px] font-bold">{c.label}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">{c.blurb}</p>
              <p className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-plum-700">
                Explore {c.label.split(' ')[0].toLowerCase()}
                <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ========================= FEATURED PROVIDERS ========================= */}
      <section className="border-y border-cream-300 texture-paper">
        <div className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">Featured &amp; highly rated</p>
              <h2 className="mt-1 font-display text-[26px] font-extrabold tracking-tight sm:text-[30px]">
                Top-rated professionals this month
              </h2>
            </div>
            <Button variant="outline" to="/explore?sort=rating" icon={TrendingUp}>
              See top rated
            </Button>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProviders.slice(0, 4).map((p) => (
              <ProviderCard key={p.id} provider={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================= RECENTLY ADDED ========================= */}
      <section className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">New on StageLink</p>
                <h2 className="mt-1 font-display text-[24px] font-extrabold tracking-tight">
                  Recently added professionals
                </h2>
              </div>
              <Link to="/explore?sort=newest" className="text-[12.5px] font-semibold text-plum-700 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {recentProviders.slice(0, 4).map((p) => (
                <ProviderCard key={p.id} provider={p} compact />
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">Popular services</p>
            <h2 className="mt-1 font-display text-[24px] font-extrabold tracking-tight">Most requested on StageLink</h2>
            <Card className="mt-5 divide-y divide-cream-200 p-0">
              {popularServices.map((s) => (
                <Link
                  key={s.label}
                  to={`/explore?q=${encodeURIComponent(s.label)}`}
                  className="flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-cream-50"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700">
                    <s.icon className="size-4.5" strokeWidth={2.1} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-bold">{s.label}</span>
                    <span className="block text-[11.5px] text-ink-500">{s.count} providers available</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-[10.5px] uppercase tracking-wide text-ink-400">from</span>
                    <span className="block text-[13px] font-extrabold">{ghsShort(s.from)}</span>
                  </span>
                </Link>
              ))}
            </Card>

            <Card className="mt-5 border-gold-200 bg-gradient-to-br from-gold-50 to-cream-50">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-plum-800 text-gold-200">
                  <Lock className="size-4.5" strokeWidth={2.1} />
                </span>
                <div>
                  <p className="text-[14px] font-bold">Escrow-protected bookings</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-600">
                    Your deposit is held securely by the Ghana Gateway (Paystack / Flutterwave) and only released to
                    the provider after the performance is delivered.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ============================ DUAL ROLE ============================ */}
      <section className="border-y border-cream-300 bg-plum-950">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <div>
            <Badge tone="dark" icon={Repeat}>
              Two-way marketplace
            </Badge>
            <h2 className="mt-4 font-display text-[28px] font-extrabold leading-tight tracking-tight text-white sm:text-[32px]">
              Be the talent. Book the talent. <span className="gold-text">Same account.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-plum-200/80">
              A person can register as a service provider and also book another service provider using the same
              account. Switch between your client and provider dashboards instantly — no second login, no duplicate
              profiles.
            </p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                { icon: Sparkles, text: 'Advertise services & receive bookings' },
                { icon: Search, text: 'Discover and hire other professionals' },
                { icon: CreditCard, text: 'Earn payouts and pay deposits' },
                { icon: MessageCircle, text: 'One unified message inbox' },
              ].map((f) => (
                <li key={f.text} className="flex items-center gap-2.5 text-[12.5px] text-plum-100/85">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-gold-400/25 bg-white/5 text-gold-300">
                    <f.icon className="size-3.5" strokeWidth={2.2} />
                  </span>
                  {f.text}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-2.5">
              <Button size="md" to="/register" icon={ArrowRight}>
                Create your account
              </Button>
              <Button
                variant="outline"
                size="md"
                to="/how-it-works"
                className="border-white/25 bg-white/5 text-white hover:bg-white/10"
              >
                See how it works
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-white/10 bg-white/[0.06]">
              <span className="grid size-9 place-items-center rounded-xl bg-gold-500 text-plum-950">
                <Sparkles className="size-4.5" />
              </span>
              <p className="mt-3 text-[13.5px] font-bold text-white">Provider dashboard</p>
              <ul className="mt-2.5 space-y-1.5 text-[12px] text-plum-100/75">
                <li className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-gold-400" /> Profile &amp; media uploads</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-gold-400" /> Availability calendar</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-gold-400" /> Booking requests inbox</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-gold-400" /> Earnings &amp; payouts</li>
              </ul>
            </Card>
            <Card className="border-white/10 bg-white/[0.06] sm:mt-8">
              <span className="grid size-9 place-items-center rounded-xl bg-white/10 text-gold-200">
                <Users className="size-4.5" />
              </span>
              <p className="mt-3 text-[13.5px] font-bold text-white">Client dashboard</p>
              <ul className="mt-2.5 space-y-1.5 text-[12px] text-plum-100/75">
                <li className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-gold-400" /> Search &amp; compare providers</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-gold-400" /> Booking requests</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-gold-400" /> Secure deposits</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-gold-400" /> Reviews &amp; ratings</li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* =========================== TESTIMONIALS =========================== */}
      <section className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6">
        <div className="text-center">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">Trusted across Ghana</p>
          <h2 className="mt-1 font-display text-[26px] font-extrabold tracking-tight sm:text-[30px]">
            What clients and performers say
          </h2>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {testimonials.map((t) => (
            <Card key={t.id} className="flex flex-col">
              <Quote className="size-6 text-gold-400" />
              <p className="mt-3 flex-1 text-[13.5px] leading-relaxed text-ink-700">“{t.quote}”</p>
              <div className="mt-5 flex items-center gap-3 border-t border-cream-200 pt-4">
                <Avatar src={t.avatar} name={t.name} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold">{t.name}</p>
                  <p className="truncate text-[11.5px] text-ink-500">{t.role}</p>
                </div>
                <Stars value={t.rating} className="ml-auto" />
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* =========================== SAFETY STRIP =========================== */}
      <section className="border-y border-cream-300 texture-paper">
        <div className="mx-auto grid w-full max-w-[1320px] gap-5 px-4 py-12 sm:px-6 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, title: 'Admin-verified profiles', body: 'Every provider is reviewed and approved before listing.' },
            { icon: Lock, title: 'Encrypted & private', body: 'Passwords hashed, sensitive data encrypted at rest.' },
            { icon: CreditCard, title: 'Secure Ghana payments', body: 'Mobile Money, Telecel Cash, AT Money and bank cards.' },
            { icon: Clock, title: 'No double bookings', body: 'Confirmed dates are automatically blocked in the calendar.' },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-plum-700 shadow-[var(--shadow-soft)]">
                <f.icon className="size-4.5" strokeWidth={2.1} />
              </span>
              <div>
                <p className="text-[13.5px] font-bold">{f.title}</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-500">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ======================== PROVIDER CTA + CONTACT ======================== */}
      <section className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card className="relative overflow-hidden border-plum-700 brand-gradient p-7 sm:p-9">
            <svg className="pointer-events-none absolute -right-10 -top-10 size-64 opacity-25" viewBox="0 0 240 240" fill="none">
              {[0, 30, 60, 90].map((o) => (
                <path
                  key={o}
                  d={`M-20 ${200 - o} C 60 ${120 - o}, 140 ${230 - o}, 260 ${90 - o}`}
                  stroke="#e8ce86"
                  strokeOpacity="0.5"
                  strokeWidth="1.1"
                />
              ))}
            </svg>
            <Badge tone="dark" icon={Play}>
              For entertainers
            </Badge>
            <h2 className="relative mt-4 max-w-lg font-display text-[26px] font-extrabold leading-tight tracking-tight text-white sm:text-[30px]">
              Turn your talent into a booking calendar.
            </h2>
            <p className="relative mt-3 max-w-xl text-[13.5px] leading-relaxed text-plum-100/80">
              Create a professional profile, upload performance videos, set your charges per performance, event or
              service, manage availability and get paid securely. Provider registration is free.
            </p>
            <div className="relative mt-7 flex flex-wrap gap-2.5">
              <Button size="md" to="/register" state={{ role: 'provider' }} icon={Sparkles}>
                Register as Provider
              </Button>
              <Button
                variant="outline"
                size="md"
                to="/how-it-works"
                className="border-white/25 bg-white/5 text-white hover:bg-white/10"
              >
                Provider requirements
              </Button>
            </div>
            <p className="relative mt-5 text-[11.5px] text-plum-200/70">
              All submitted information is reviewed and approved by an administrator before your profile becomes
              publicly available.
            </p>
          </Card>

          <SectionCard title="Contact & customer support" subtitle="We respond within one business day" icon={Headphones}>
            <div className="space-y-3">
              {[
                { icon: Phone, label: 'Support line', value: platform.supportPhone, href: `tel:${platform.supportPhone.replace(/\s/g, '')}` },
                { icon: MessageCircle, label: 'WhatsApp', value: platform.whatsapp, href: `https://wa.me/${platform.whatsapp.replace(/\D/g, '')}` },
                { icon: Mail, label: 'Email', value: platform.supportEmail, href: `mailto:${platform.supportEmail}` },
                { icon: MapPin, label: 'Office', value: platform.address },
              ].map((c) => (
                <div key={c.label} className="flex items-start gap-3 rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-plum-700 shadow-[var(--shadow-soft)]">
                    <c.icon className="size-4" strokeWidth={2.1} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{c.label}</p>
                    {c.href ? (
                      <a href={c.href} className="block text-[13px] font-bold text-ink-900 hover:text-plum-700">
                        {c.value}
                      </a>
                    ) : (
                      <p className="text-[13px] font-bold text-ink-900">{c.value}</p>
                    )}
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-2 pt-1">
                <Button variant="secondary" size="sm" to="/how-it-works">
                  Help centre
                </Button>
                <Button variant="outline" size="sm" to="/login">
                  Sign in
                </Button>
              </div>
            </div>
          </SectionCard>
        </div>
      </section>

      {/* ======================== BOTTOM REGISTER STRIP ======================== */}
      <section className="mx-auto w-full max-w-[1320px] px-4 pb-16 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-200 bg-gold-50 px-5 py-4">
          <p className="text-[13.5px] font-semibold text-gold-900">
            Are you an entertainment professional? Join StageLink to advertise your services and receive bookings.
          </p>
          <Button size="sm" to="/register" state={{ role: 'provider' }} icon={ArrowRight}>
            Register as Provider
          </Button>
        </div>
      </section>
    </div>
  )
}
