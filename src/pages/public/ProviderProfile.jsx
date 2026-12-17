import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BadgeCheck,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Globe2,
  Heart,
  Languages,
  MapPin,
  MessageSquare,
  Music,
  Play,
  Quote,
  Route,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Video,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Card,
  Field,
  InfoNote,
  Input,
  ProgressBar,
  Select,
  Stars,
  Tabs,
  Textarea,
} from '@/components/ui'
import { MiniCalendar } from '@/components/feature/MiniCalendar'
import { getProviderBySlug, providers } from '@/data/mock'
import { useApp } from '@/context/AppContext'
import { EVENT_TYPES } from '@/lib/constants'
import { cn, formatDateLong, ghs, ghsShort, toISODate } from '@/lib/utils'

const PAYMENT_CHIPS = [
  { label: 'MTN MoMo', color: '#FFCC00' },
  { label: 'Telecel', color: '#E4002B' },
  { label: 'AT', color: '#0072CE' },
  { label: 'VISA', color: '#1A1F71' },
]

export default function ProviderProfile() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { signedIn, savedIds, toggleSaved, addBooking, signIn, pushToast } = useApp()

  const provider = getProviderBySlug(slug) || providers[0]

  const [activeTab, setActiveTab] = useState('about')
  const [selectedServiceId, setSelectedServiceId] = useState(provider.services?.[0]?.id)
  const [eventType, setEventType] = useState('Wedding Reception')
  const [date, setDate] = useState('2026-12-19')
  const [time, setTime] = useState('16:00')
  const [venue, setVenue] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const service = useMemo(
    () => provider.services?.find((s) => s.id === selectedServiceId) || provider.services?.[0],
    [provider, selectedServiceId],
  )

  const saved = savedIds.includes(provider.id)
  const depositPct = provider.id === 'p2' ? 40 : 40
  const deposit = Math.round(((service?.price || provider.startingPrice) * depositPct) / 100)
  const platformFee = 50
  const isBlocked = provider.availability?.blocked?.includes(date)

  const ratingBreakdown = useMemo(() => {
    const r = provider.reviews?.length ? provider.reviews : [{ rating: 5 }, { rating: 5 }, { rating: 4 }]
    return [5, 4, 3, 2, 1].map((star) => {
      const count = r.filter((x) => Math.round(x.rating) === star).length
      return { star, count, pct: Math.round((count / r.length) * 100) }
    })
  }, [provider])

  const gallery = provider.gallery?.length
    ? provider.gallery
    : [
        { id: 'g1', title: 'Live performance reel', duration: '03:12', type: 'video', thumb: provider.cover },
        { id: 'g2', title: 'Stage showcase', duration: '02:40', type: 'video', thumb: provider.cover },
      ]

  function handleBook() {
    if (isBlocked) return
    if (!signedIn) {
      navigate('/login', { state: { from: `/providers/${provider.slug}`, role: 'client' } })
      return
    }
    setSubmitting(true)
    addBooking({
      providerId: provider.id,
      providerName: provider.name,
      providerTagline: provider.tagline,
      serviceName: service?.name,
      eventType,
      eventDate: date,
      eventTime: time,
      venue: venue || 'To be confirmed',
      city: provider.city,
      fee: service?.price || provider.startingPrice,
      depositPct,
      notes,
    })
    setSubmitting(false)
    navigate('/client/bookings')
  }

  function handleSave() {
    if (!signedIn) {
      signIn('client')
    }
    toggleSaved(provider.id)
  }

  return (
    <div>
      {/* ============================ Hero banner ============================ */}
      <section className="relative">
        <div className="relative h-[230px] overflow-hidden sm:h-[300px]">
          <img src={provider.cover} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-plum-950 via-plum-950/70 to-plum-950/25" />
        </div>

        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6">
          <div className="relative -mt-24 flex flex-wrap items-end gap-5 sm:-mt-28">
            <img
              src={provider.avatar}
              alt={provider.name}
              className="size-28 shrink-0 rounded-3xl border-4 border-cream-100 object-cover shadow-[var(--shadow-lift)] sm:size-36"
            />
            <div className="min-w-0 flex-1 pb-1">
              <nav className="mb-2 flex items-center gap-1.5 text-[11.5px] text-plum-100/70">
                <Link to="/" className="hover:text-gold-200">
                  Home
                </Link>
                <ChevronRight className="size-3" />
                <Link to="/explore" className="hover:text-gold-200">
                  Explore Talent
                </Link>
                <ChevronRight className="size-3" />
                <span className="font-semibold text-gold-200">{provider.name}</span>
              </nav>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-[26px] font-extrabold tracking-tight text-white sm:text-[32px]">
                  {provider.name}
                </h1>
                <span className="text-[13px] text-plum-100/70">·</span>
                <p className="text-[13.5px] font-semibold text-plum-100/85">{provider.tagline}</p>
              </div>

              {provider.verified && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge tone="green" icon={BadgeCheck}>
                    Verified Provider
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] text-white/85">
                    <Stars value={provider.rating} size="xs" />
                    <span className="font-bold text-gold-300">{provider.rating.toFixed(1)}</span>
                    <span className="text-plum-100/70">({provider.reviewCount} Reviews)</span>
                  </span>
                </div>
              )}

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-plum-100/80">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-gold-300" />
                  {provider.city}, {provider.region} · {provider.travel ? 'Willing to travel nationwide' : 'Local area only'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="size-3.5 text-gold-300" />
                  {provider.stats.completedBookings} bookings completed
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {provider.categories.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-plum-100/90 backdrop-blur"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex w-full shrink-0 flex-col items-stretch gap-2 pb-1 sm:w-auto">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur">
                <p className="text-[10.5px] font-semibold uppercase tracking-wide text-plum-100/70">From</p>
                <p className="text-[17px] font-extrabold text-white">
                  {ghsShort(provider.startingPrice)}
                  <span className="text-[11.5px] font-medium text-plum-100/70"> / event</span>
                </p>
              </div>
              <Button size="md" icon={MessageSquare} onClick={() => navigate(signedIn ? '/client/messages' : '/login')}>
                Message Provider
              </Button>
              <Button
                variant="outline"
                size="md"
                icon={Heart}
                onClick={handleSave}
                className={cn(
                  'border-white/25 bg-white/5 text-white hover:bg-white/10',
                  saved && 'border-gold-400 bg-gold-500/20 text-gold-100',
                )}
              >
                {saved ? 'Saved to Favorites' : 'Save to Favorites'}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== Body ============================== */}
      <div className="mx-auto grid w-full max-w-[1320px] gap-7 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_380px]">
        {/* ------------------------- LEFT ------------------------- */}
        <div className="min-w-0 space-y-6">
          <Tabs
            variant="underline"
            value={activeTab}
            onChange={setActiveTab}
            tabs={[
              { value: 'about', label: 'About & Experience' },
              { value: 'media', label: 'Gallery & Videos', count: gallery.length },
              { value: 'packages', label: 'Packages & Charges', count: provider.services?.length },
              { value: 'reviews', label: 'Client Reviews', count: provider.reviewCount },
            ]}
          />

          {activeTab === 'about' && (
            <div className="space-y-6 animate-fade">
              <Card>
                <h2 className="font-display text-[18px] font-extrabold">About &amp; Performance Experience</h2>
                <p className="mt-3 text-[13.5px] leading-relaxed text-ink-700">{provider.about}</p>

                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {provider.highlights?.map((h) => (
                    <div key={h} className="flex items-center gap-2.5 rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5">
                      <CheckCircle2 className="size-4 shrink-0 text-gold-600" />
                      <span className="text-[12.5px] font-semibold text-ink-800">{h}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { icon: Briefcase, label: 'Bookings completed', value: provider.stats.completedBookings },
                  { icon: Clock, label: 'Typical response', value: provider.stats.responseTime },
                  { icon: Users, label: 'Repeat clients', value: `${provider.stats.repeatClients}%` },
                  { icon: Languages, label: 'Languages', value: provider.languages?.join(', ') },
                ].map((s) => (
                  <Card key={s.label}>
                    <span className="grid size-9 place-items-center rounded-xl bg-plum-50 text-plum-700">
                      <s.icon className="size-4" strokeWidth={2.1} />
                    </span>
                    <p className="mt-2.5 text-[15px] font-extrabold">{s.value}</p>
                    <p className="text-[11.5px] text-ink-500">{s.label}</p>
                  </Card>
                ))}
              </div>

              <Card>
                <h2 className="flex items-center gap-2 font-display text-[17px] font-extrabold">
                  <Route className="size-4.5 text-plum-700" /> Location &amp; Areas of Operation
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-cream-200 bg-cream-50 p-4">
                    <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-400">Based in</p>
                    <p className="mt-1 text-[14px] font-bold">
                      {provider.city}, {provider.region}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-ink-600">
                      <Globe2 className="size-3.5 text-plum-600" />
                      {provider.travel
                        ? `Will travel up to ${provider.travelRadiusKm} km`
                        : 'Performs locally within 60 km'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-cream-200 bg-cream-50 p-4">
                    <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-400">Coverage</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {['Greater Accra', 'Central', 'Eastern', 'Ashanti', 'Volta'].map((r) => (
                        <Badge key={r} tone="plum">
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <h2 className="flex items-center gap-2 font-display text-[17px] font-extrabold">
                  <CalendarDays className="size-4.5 text-plum-700" /> Availability &amp; Booking Terms
                </h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-[1fr_auto]">
                  <ul className="space-y-3 text-[13px] text-ink-700">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      Minimum {provider.availability?.noticeDays} days&apos; notice for confirmed bookings.
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      {provider.availability?.acceptingLastMinute
                        ? 'Accepting last-minute bookings for available dates.'
                        : 'Does not accept last-minute bookings.'}
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      Confirmed dates are automatically blocked to prevent double bookings.
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      40% deposit secures the date; balance due on the event day.
                    </li>
                  </ul>
                  <div className="w-full min-w-[220px]">
                    <MiniCalendar
                      value={date}
                      onChange={setDate}
                      blocked={provider.availability?.blocked || []}
                      booked={provider.availability?.blocked?.slice(0, 2) || []}
                      initialMonth="2026-12-01"
                    />
                  </div>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="space-y-6 animate-fade">
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-display text-[18px] font-extrabold">
                    <Video className="size-4.5 text-plum-700" /> Performance Gallery &amp; Videos
                  </h2>
                  <Badge tone="gold" icon={Sparkles}>
                    {provider.stats.videosUploaded || gallery.length} videos · {provider.stats.photosUploaded || 24} photos
                  </Badge>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.map((g) => (
                    <div key={g.id} className="group relative overflow-hidden rounded-2xl border border-cream-300">
                      <div className="relative aspect-[4/3] overflow-hidden bg-plum-900">
                        <img
                          src={g.thumb}
                          alt={g.title}
                          loading="lazy"
                          className="size-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-plum-950/80 via-plum-950/10 to-transparent" />
                        <button
                          type="button"
                          onClick={() =>
                            pushToast({ title: 'Video preview', description: `Now playing “${g.title}”. Video streaming is part of Phase 6.` })
                          }
                          className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold-500/95 text-plum-950 shadow-[var(--shadow-gold)] transition hover:scale-110"
                          aria-label={`Play ${g.title}`}
                        >
                          <Play className="size-5 fill-plum-950" />
                        </button>
                        <span className="absolute bottom-3 right-3 rounded-md bg-plum-950/80 px-2 py-0.5 text-[10.5px] font-bold text-white">
                          {g.duration}
                        </span>
                      </div>
                      <div className="bg-white p-3">
                        <p className="truncate text-[12.5px] font-bold">{g.title}</p>
                        <p className="text-[11px] text-ink-500">Performance video · HD</p>
                      </div>
                    </div>
                  ))}
                </div>
                <InfoNote tone="blue" className="mt-4" icon={ShieldCheck}>
                  All media is reviewed by StageLink administrators. Providers must upload original performance
                  footage only.
                </InfoNote>
              </Card>
            </div>
          )}

          {activeTab === 'packages' && (
            <div className="space-y-6 animate-fade">
              <Card>
                <h2 className="flex items-center gap-2 font-display text-[18px] font-extrabold">
                  <Music className="size-4.5 text-plum-700" /> Service Packages &amp; Charges
                </h2>
                <div className="mt-4 space-y-3">
                  {provider.services?.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedServiceId(s.id)}
                      className={cn(
                        'flex w-full flex-wrap items-start justify-between gap-4 rounded-2xl border p-4 text-left transition',
                        selectedServiceId === s.id
                          ? 'border-gold-500 bg-gold-50 shadow-[0_0_0_1px_var(--color-gold-500)]'
                          : 'border-cream-300 bg-white hover:border-plum-200',
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[14.5px] font-bold">{s.name}</p>
                          {s.popular && <Badge tone="gold">Popular</Badge>}
                          {selectedServiceId === s.id && (
                            <Badge tone="green" icon={CheckCircle2}>
                              Selected
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-600">{s.description}</p>
                        <p className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] text-ink-500">
                          <Clock className="size-3.5" /> {s.duration}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-[19px] font-extrabold">{ghs(s.price, { decimals: 0 })}</p>
                        <p className="text-[11px] text-ink-500">
                          Deposit {ghs(Math.round((s.price * depositPct) / 100), { decimals: 0 })}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="mt-5 grid gap-4 rounded-2xl border border-cream-200 bg-cream-50 p-4 sm:grid-cols-3">
                  {[
                    { label: 'Payment terms', value: `${depositPct}% deposit, balance on event day` },
                    { label: 'Cancellation', value: 'Free up to 14 days before the event' },
                    { label: 'Included', value: 'Sound system, setup and soundcheck' },
                  ].map((p) => (
                    <div key={p.label}>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{p.label}</p>
                      <p className="mt-1 text-[12.5px] font-semibold text-ink-800">{p.value}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <h2 className="font-display text-[17px] font-extrabold">Custom requirements?</h2>
                <p className="mt-2 text-[13px] text-ink-600">
                  Send the provider a message describing your event and they will prepare a tailored quote.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Input placeholder="Your name" />
                  <Input placeholder="Event date" type="date" />
                  <Textarea className="sm:col-span-2" placeholder="Describe your event requirements…" />
                </div>
                <Button
                  className="mt-3"
                  icon={Send}
                  onClick={() =>
                    pushToast({
                      title: 'Enquiry sent',
                      description: `${provider.name} typically replies ${provider.stats.responseTime}.`,
                    })
                  }
                >
                  Send enquiry
                </Button>
              </Card>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6 animate-fade">
              <Card>
                <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
                  <div className="text-center sm:text-left">
                    <p className="font-display text-[42px] font-extrabold leading-none">{provider.rating.toFixed(1)}</p>
                    <Stars value={provider.rating} size="lg" className="mt-2 justify-center sm:justify-start" />
                    <p className="mt-2 text-[12px] text-ink-500">
                      {provider.rating.toFixed(1)} out of 5 ({provider.reviewCount} verified bookings)
                    </p>
                  </div>
                  <div className="space-y-2">
                    {ratingBreakdown.map((r) => (
                      <div key={r.star} className="flex items-center gap-3">
                        <span className="inline-flex w-10 shrink-0 items-center gap-1 text-[11.5px] font-semibold text-ink-600">
                          {r.star} <Star className="size-3 fill-gold-500 text-gold-500" />
                        </span>
                        <ProgressBar value={r.pct} className="flex-1" />
                        <span className="w-10 shrink-0 text-right text-[11px] text-ink-500">{r.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card>
                <h2 className="font-display text-[17px] font-extrabold">Client Reviews</h2>
                <p className="mt-1 text-[12px] text-ink-500">
                  Only clients with eligible completed bookings can submit a review.
                </p>
                <ul className="mt-4 divide-y divide-cream-200">
                  {(provider.reviews?.length
                    ? provider.reviews
                    : [{ id: 'r0', client: 'Abena K.', rating: 5, text: 'Outstanding performance and very professional.', date: '2026-11-28', service: 'Live Band', verified: true }]
                  ).map((r) => (
                    <li key={r.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-3">
                        <Avatar src={r.avatar} name={r.client} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[13px] font-bold">{r.client}</p>
                            <Stars value={r.rating} size="xs" />
                            {r.verified && (
                              <Badge tone="green" icon={BadgeCheck} className="text-[10px]">
                                Verified booking
                              </Badge>
                            )}
                            <span className="text-[11px] text-ink-400">{r.date}</span>
                          </div>
                          <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-700">{r.text}</p>
                          {r.service && <p className="mt-1.5 text-[11px] text-ink-400">Service: {r.service}</p>}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="border-gold-200 bg-gold-50">
                <Quote className="size-5 text-gold-600" />
                <p className="mt-2 text-[13px] font-semibold text-gold-900">
                  Reviews are tied to completed bookings and can only be left by the client who booked the
                  performance — this keeps StageLink ratings trustworthy.
                </p>
              </Card>
            </div>
          )}
        </div>

        {/* ------------------------- RIGHT (booking) ------------------------- */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="overflow-hidden p-0">
            <div className="border-b border-cream-200 bg-gradient-to-br from-plum-800 to-plum-950 px-5 py-4">
              <h2 className="font-display text-[17px] font-extrabold text-white">Book {provider.name}</h2>
              <p className="mt-0.5 text-[12px] text-plum-100/75">
                Starting at {ghsShort(provider.startingPrice)} per performance
              </p>
            </div>

            <div className="space-y-4 p-5">
              <MiniCalendar
                value={date}
                onChange={setDate}
                blocked={provider.availability?.blocked || []}
                booked={provider.availability?.blocked?.slice(0, 2) || []}
                initialMonth="2026-12-01"
                compact
              />

              <Field label="Event Type">
                <Select value={eventType} onChange={(e) => setEventType(e.target.value)}>
                  {EVENT_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Date">
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </Field>
                <Field label="Time">
                  <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                </Field>
              </div>

              <Field label="Event Location" hint="Venue, town and region">
                <Input
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="e.g. Labadi Beach Event Grounds, Accra"
                />
              </Field>

              <Field label="Selected Package">
                <Select value={selectedServiceId} onChange={(e) => setSelectedServiceId(e.target.value)}>
                  {provider.services?.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({ghsShort(s.price)})
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label="Event description" hint="Optional — helps the provider prepare">
                <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tell the provider about your event…" />
              </Field>

              {isBlocked && (
                <InfoNote tone="amber">
                  {provider.name} is already booked on {formatDateLong(date)}. Please choose another date — StageLink
                  blocks confirmed dates automatically.
                </InfoNote>
              )}

              <div className="rounded-2xl border border-cream-300 bg-cream-50 p-4 text-[12.5px]">
                {[
                  ['Total Fee', ghs(service?.price || provider.startingPrice)],
                  [`Deposit Required (${depositPct}%)`, ghs(deposit)],
                  ['Platform Service Fee', ghs(platformFee)],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between py-1">
                    <span className="text-ink-600">{label}</span>
                    <span className="font-semibold text-ink-900">{value}</span>
                  </div>
                ))}
                <div className="mt-2 flex items-center justify-between border-t border-cream-300 pt-2.5">
                  <span className="text-[13px] font-bold">Payable now</span>
                  <span className="font-display text-[17px] font-extrabold text-gold-700">
                    {ghs(deposit + platformFee)}
                  </span>
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11.5px] font-semibold text-ink-600">Accepted payment methods</p>
                <div className="flex flex-wrap gap-1.5">
                  {PAYMENT_CHIPS.map((c) => (
                    <span
                      key={c.label}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-cream-300 bg-white px-2 py-1 text-[10.5px] font-bold text-ink-700"
                    >
                      <span className="size-2 rounded-full" style={{ background: c.color }} />
                      {c.label}
                    </span>
                  ))}
                </div>
              </div>

              <Button fullWidth size="lg" icon={Send} onClick={handleBook} loading={submitting} disabled={isBlocked}>
                Request Booking
              </Button>
              <p className="text-center text-[11px] leading-relaxed text-ink-500">
                Deposit {ghs(deposit)} · Held securely in escrow
              </p>
              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-emerald-700">
                <CheckCircle2 className="size-3.5" /> No double-booking guarantee · Escrow protection
              </p>
            </div>
          </Card>

          <Card className="mt-4 border-gold-200 bg-gradient-to-br from-gold-50 to-cream-50">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-800 text-gold-200">
                <CreditCard className="size-4" strokeWidth={2.1} />
              </span>
              <div>
                <p className="text-[13px] font-bold">Secure Ghana payments</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-600">
                  Mobile Money (MTN MoMo, Telecel Cash, AT Money) and bank cards via Paystack / Flutterwave.
                </p>
              </div>
            </div>
          </Card>

          <Card className="mt-4">
            <p className="text-[12.5px] font-bold">Other professionals you may like</p>
            <div className="mt-3 space-y-2.5">
              {providers
                .filter((p) => p.id !== provider.id && p.status === 'approved')
                .slice(0, 3)
                .map((p) => (
                  <Link
                    key={p.id}
                    to={`/providers/${p.slug}`}
                    className="flex items-center gap-2.5 rounded-xl border border-cream-200 p-2.5 transition hover:border-plum-200 hover:bg-cream-50"
                  >
                    <img src={p.avatar} alt="" loading="lazy" className="size-9 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-bold">{p.name}</span>
                      <span className="block truncate text-[11px] text-ink-500">{p.serviceType}</span>
                    </span>
                    <span className="shrink-0 text-[11.5px] font-bold text-gold-700">
                      {ghsShort(p.startingPrice)}
                    </span>
                  </Link>
                ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}
