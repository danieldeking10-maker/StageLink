import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  Filter,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  EmptyState,
  Pagination,
  ProgressBar,
  Select,
} from '@/components/ui'
import { CategoryIcon } from '@/components/feature/CategoryIcon'
import { ProviderCard } from '@/components/feature/ProviderCard'
import { categories, providers } from '@/data/mock'
import { EVENT_TYPES, GH_CITIES } from '@/lib/constants'
import { cn, ghsShort } from '@/lib/utils'

const LOCATION_FILTERS = ['Accra', 'Tema', 'Kumasi', 'Takoradi']
const RATING_FILTERS = [
  { value: 'all', label: 'All ratings' },
  { value: '4.5', label: '4.5+ stars' },
  { value: '4.8', label: '4.8+ stars' },
  { value: 'top', label: 'Top rated only' },
]
const SORTS = [
  { value: 'featured', label: 'Featured & Highly Rated' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
  { value: 'reviews', label: 'Most reviews' },
]
const PAGE_SIZE = 8

export default function Explore({ variant = 'public' }) {
  const [params, setParams] = useSearchParams()
  const isClient = variant === 'client'

  const [query, setQuery] = useState(params.get('q') || '')
  const [city, setCity] = useState(params.get('city') || '')
  const [category, setCategory] = useState(params.get('category') || '')
  const [eventType, setEventType] = useState(params.get('event') || '')
  const [sort, setSort] = useState(params.get('sort') || 'featured')
  const [page, setPage] = useState(1)

  const [maxPrice, setMaxPrice] = useState(10000)
  const [minRating, setMinRating] = useState('all')
  const [locations, setLocations] = useState([])
  const [travelOnly, setTravelOnly] = useState(false)
  const [weekendOnly, setWeekendOnly] = useState(false)
  const [openCalendar, setOpenCalendar] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const view = params.get('view')

  useEffect(() => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    if (city) next.set('city', city)
    if (category) next.set('category', category)
    if (eventType) next.set('event', eventType)
    if (sort && sort !== 'featured') next.set('sort', sort)
    if (view) next.set('view', view)
    setParams(next, { replace: true })
    setPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, city, category, eventType, sort, view])

  const approved = useMemo(() => providers.filter((p) => p.status === 'approved'), [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = approved.filter((p) => {
      const haystack = [p.name, p.tagline, p.serviceType, p.city, p.region, ...p.categories, ...p.highlights]
        .join(' ')
        .toLowerCase()
      if (q && !haystack.includes(q)) return false
      if (city && !`${p.city} ${p.region}`.toLowerCase().includes(city.toLowerCase())) return false
      if (category && !p.categories.some((c) => c.toLowerCase() === category.toLowerCase())) return false
      if (p.startingPrice > maxPrice) return false
      if (minRating === 'top' && !p.badges?.includes('Top Rated')) return false
      if (minRating !== 'all' && minRating !== 'top' && p.rating < Number(minRating)) return false
      if (locations.length && !locations.some((l) => p.city.toLowerCase().includes(l.toLowerCase()))) return false
      if (travelOnly && !p.travel) return false
      if (weekendOnly && !p.availability?.acceptingLastMinute) return false
      if (openCalendar && p.availability?.blocked?.length > 6) return false
      return true
    })

    const sorted = [...list]
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
    else if (sort === 'price-low') sorted.sort((a, b) => a.startingPrice - b.startingPrice)
    else if (sort === 'price-high') sorted.sort((a, b) => b.startingPrice - a.startingPrice)
    else if (sort === 'reviews') sorted.sort((a, b) => b.reviewCount - a.reviewCount)
    else sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating)
    return sorted
  }, [approved, query, city, category, maxPrice, minRating, locations, travelOnly, weekendOnly, openCalendar, sort])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const activeFilterCount =
    (maxPrice < 10000 ? 1 : 0) +
    (minRating !== 'all' ? 1 : 0) +
    locations.length +
    (travelOnly ? 1 : 0) +
    (weekendOnly ? 1 : 0) +
    (openCalendar ? 1 : 0)

  function resetFilters() {
    setMaxPrice(10000)
    setMinRating('all')
    setLocations([])
    setTravelOnly(false)
    setWeekendOnly(false)
    setOpenCalendar(false)
  }

  const headingLocation = city || (locations.length === 1 ? locations[0] : '') || 'Ghana'

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-bold">Filter Results</h3>
        <div className="flex items-center gap-2">
          <Badge tone="plum">{filtered.length} available</Badge>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-plum-700 hover:underline"
            >
              <RotateCcw className="size-3" /> Reset
            </button>
          )}
        </div>
      </div>

      <div>
        <p className="text-[12.5px] font-bold text-ink-700">Price Range (GHS)</p>
        <p className="mt-1 text-[12px] text-ink-500">
          GHS 1,500 – <span className="font-bold text-ink-800">{ghsShort(maxPrice)}</span>
        </p>
        <input
          type="range"
          min={1500}
          max={10000}
          step={500}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value))
            setPage(1)
          }}
          className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-cream-300 accent-gold-600"
        />
        <div className="mt-1 flex justify-between text-[10.5px] text-ink-400">
          <span>GHS 1,500</span>
          <span>GHS 10,000+</span>
        </div>
      </div>

      <div className="border-t border-cream-200 pt-5">
        <p className="text-[12.5px] font-bold text-ink-700">Location</p>
        <div className="mt-2.5 space-y-2.5">
          {LOCATION_FILTERS.map((loc) => (
            <Checkbox
              key={loc}
              id={`loc-${loc}`}
              label={loc}
              checked={locations.includes(loc)}
              onChange={(checked) => {
                setLocations((prev) => (checked ? [...prev, loc] : prev.filter((l) => l !== loc)))
                setPage(1)
              }}
            />
          ))}
          <Checkbox
            id="travel"
            label="Willing to travel"
            checked={travelOnly}
            onChange={(v) => {
              setTravelOnly(v)
              setPage(1)
            }}
          />
        </div>
      </div>

      <div className="border-t border-cream-200 pt-5">
        <p className="text-[12.5px] font-bold text-ink-700">Rating</p>
        <div className="mt-2.5 space-y-1.5">
          {RATING_FILTERS.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => {
                setMinRating(r.value)
                setPage(1)
              }}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium transition',
                minRating === r.value ? 'bg-gold-50 text-plum-900 ring-1 ring-gold-300' : 'text-ink-600 hover:bg-cream-100',
              )}
            >
              {r.value !== 'all' && r.value !== 'top' && <Star className="size-3.5 fill-gold-500 text-gold-500" />}
              {r.value === 'top' && <TrendingUp className="size-3.5 text-plum-600" />}
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-cream-200 pt-5">
        <p className="text-[12.5px] font-bold text-ink-700">Availability</p>
        <div className="mt-2.5 space-y-2.5">
          <Checkbox
            id="weekend"
            label="Available this weekend"
            checked={weekendOnly}
            onChange={(v) => {
              setWeekendOnly(v)
              setPage(1)
            }}
          />
          <Checkbox
            id="open"
            label="Open calendar"
            description="Few unavailable dates"
            checked={openCalendar}
            onChange={(v) => {
              setOpenCalendar(v)
              setPage(1)
            }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-gold-200 bg-gold-50 p-3.5">
        <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-gold-900">
          <BadgeCheck className="size-4" /> Every listing is admin-verified
        </p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-gold-800">
          Profiles show a verification badge only after StageLink administrators review the provider&apos;s documents
          and media.
        </p>
      </div>
    </div>
  )

  return (
    <div>
      {/* ------------------------------- Hero / search ------------------------------- */}
      {isClient ? (
        <div className="mb-6 rounded-2xl border border-cream-300 bg-white p-4 shadow-[var(--shadow-soft)]">
          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-[200px] flex-1">
              <span className="mb-1.5 block text-[11.5px] font-semibold text-ink-600">Search talent</span>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search performers, bands, DJs…"
                  className="h-11 w-full rounded-xl border border-cream-300 bg-white pl-10 pr-3 text-[13px] focus-ring"
                />
              </div>
            </label>
            <label className="w-full sm:w-[150px]">
              <span className="mb-1.5 block text-[11.5px] font-semibold text-ink-600">Location</span>
              <Select value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="">All locations</option>
                {GH_CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            </label>
            <label className="w-full sm:w-[165px]">
              <span className="mb-1.5 block text-[11.5px] font-semibold text-ink-600">Event type</span>
              <Select value={eventType} onChange={(e) => setEventType(e.target.value)}>
                <option value="">Any event</option>
                {EVENT_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            </label>
            <label className="w-full sm:w-[170px]">
              <span className="mb-1.5 block text-[11.5px] font-semibold text-ink-600">Category</span>
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.key} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </label>
            <Button size="md" icon={Search} className="h-11" onClick={() => setPage(1)}>
              Search
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip active={!category} onClick={() => setCategory('')} className="border-plum-200 bg-cream-100 text-plum-800">
              All Professionals
            </Chip>
            {categories.map((c) => (
              <Chip
                key={c.key}
                active={category === c.label}
                onClick={() => setCategory(category === c.label ? '' : c.label)}
                className="border-plum-200 bg-cream-100 text-plum-800"
              >
                {c.label}
              </Chip>
            ))}
          </div>
        </div>
      ) : (
        <section className="relative overflow-hidden brand-gradient">
          <svg className="pointer-events-none absolute inset-0 size-full opacity-25" viewBox="0 0 1200 320" fill="none" aria-hidden="true">
            {[0, 40, 80, 120].map((o, i) => (
              <path
                key={o}
                d={`M-40 ${250 - o} C 300 ${140 - o}, 700 ${300 - o}, 1240 ${120 - o}`}
                stroke="#e8ce86"
                strokeOpacity={0.45 - i * 0.08}
                strokeWidth="1.1"
              />
            ))}
            {[...Array(30)].map((_, i) => (
              <circle key={i} cx={(i * 167) % 1200} cy={20 + ((i * 73) % 280)} r={1 + (i % 3) * 0.6} fill="#e8ce86" fillOpacity="0.45" />
            ))}
          </svg>

          <div className="relative mx-auto w-full max-w-[1320px] px-4 py-10 sm:px-6">
            <h1 className="text-center font-display text-[27px] font-extrabold tracking-tight text-white sm:text-[34px]">
              Find &amp; Book Verified Entertainment Professionals
            </h1>
            <p className="mt-2 text-center text-[13.5px] text-plum-100/80">
              Connect with singers, bands, DJs, dancers, and event planners across Ghana
            </p>

            <div className="mt-7 rounded-2xl border border-white/12 bg-white/[0.07] p-2 backdrop-blur-md">
              <div className="grid gap-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr_auto]">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search performers, bands, DJs, event planners…"
                    className="h-12 w-full rounded-xl border-0 bg-white pl-10 pr-3 text-[13.5px] focus-ring"
                  />
                </div>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="h-12 w-full appearance-none rounded-xl border-0 bg-white pl-9 pr-3 text-[13px] font-medium focus-ring"
                  >
                    <option value="">All locations</option>
                    {GH_CITIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="h-12 w-full appearance-none rounded-xl border-0 bg-white pl-9 pr-3 text-[13px] font-medium focus-ring"
                  >
                    <option value="">Event date</option>
                    {EVENT_TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-12 w-full appearance-none rounded-xl border-0 bg-white px-3 text-[13px] font-medium focus-ring"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.key} value={c.label}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <Button size="lg" icon={Search} className="h-12" onClick={() => setPage(1)}>
                  Search Talent
                </Button>
              </div>
            </div>

            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
              <Chip active={!category} onClick={() => setCategory('')}>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="size-3.5" /> All Professionals
                </span>
              </Chip>
              {categories.map((c) => (
                <Chip
                  key={c.key}
                  active={category === c.label}
                  onClick={() => setCategory(category === c.label ? '' : c.label)}
                >
                  {c.label}
                </Chip>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------- Body ------------------------------- */}
      <div className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6">
        {view === 'categories' && !isClient && (
          <section className="mb-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-600">Categories</p>
                <h2 className="mt-1 font-display text-[22px] font-extrabold tracking-tight">
                  Entertainment categories on StageLink
                </h2>
              </div>
              <Link to="/explore" className="text-[12.5px] font-semibold text-plum-700 hover:underline">
                Back to all talent
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c) => (
                <Card key={c.key} className="flex items-start gap-3.5">
                  <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white', c.accent)}>
                    <CategoryIcon name={c.icon} className="size-5" strokeWidth={2} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold">{c.label}</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-ink-500">{c.blurb}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <Badge tone="grey">{c.count} providers</Badge>
                      <Link
                        to={`/explore?category=${encodeURIComponent(c.label)}`}
                        className="inline-flex items-center gap-1 text-[11.5px] font-bold text-plum-700 hover:underline"
                      >
                        Browse <ChevronRight className="size-3" />
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        <div className="grid gap-7 lg:grid-cols-[268px_1fr]">
          {/* filters */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="lg:hidden">
              <Button variant="outline" fullWidth icon={SlidersHorizontal} onClick={() => setFiltersOpen((v) => !v)}>
                Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
              </Button>
            </div>
            <Card className={cn('mt-3 lg:mt-0', filtersOpen ? 'block' : 'hidden lg:block')}>{filterPanel}</Card>
          </aside>

          {/* results */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[19px] font-extrabold tracking-tight">
                  {filtered.length} Entertainment Professional{filtered.length === 1 ? '' : 's'} in {headingLocation}
                  {!city && !locations.length ? ' & surrounding areas' : ''}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {category && (
                    <button
                      type="button"
                      onClick={() => setCategory('')}
                      className="inline-flex items-center gap-1 rounded-full border border-gold-300 bg-gold-50 px-2.5 py-1 text-[11px] font-semibold text-gold-900"
                    >
                      {category} <X className="size-3" />
                    </button>
                  )}
                  {eventType && (
                    <button
                      type="button"
                      onClick={() => setEventType('')}
                      className="inline-flex items-center gap-1 rounded-full border border-gold-300 bg-gold-50 px-2.5 py-1 text-[11px] font-semibold text-gold-900"
                    >
                      {eventType} <X className="size-3" />
                    </button>
                  )}
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="inline-flex items-center gap-1 rounded-full border border-gold-300 bg-gold-50 px-2.5 py-1 text-[11px] font-semibold text-gold-900"
                    >
                      “{query}” <X className="size-3" />
                    </button>
                  )}
                </div>
              </div>
              <label className="flex items-center gap-2 text-[12px] font-semibold text-ink-500">
                Sort by:
                <Select value={sort} onChange={(e) => setSort(e.target.value)} className="h-10 w-[190px] text-[12.5px]">
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </label>
            </div>

            {visible.length ? (
              <>
                <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {visible.map((p) => (
                    <ProviderCard key={p.id} provider={p} />
                  ))}
                </div>
                <Pagination page={page} pages={pages} onChange={setPage} className="mt-8" />
              </>
            ) : (
              <Card className="mt-5">
                <EmptyState
                  icon={Filter}
                  title="No professionals match your filters"
                  description="Try widening your price range, removing a location filter, or searching for a different service."
                  action={
                    <Button
                      variant="outline"
                      icon={RotateCcw}
                      onClick={() => {
                        resetFilters()
                        setQuery('')
                        setCategory('')
                        setCity('')
                        setEventType('')
                      }}
                    >
                      Clear all filters
                    </Button>
                  }
                />
              </Card>
            )}

            {/* availability snapshot */}
            {visible.length > 0 && (
              <Card className="mt-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700">
                      <Users className="size-4.5" strokeWidth={2.1} />
                    </span>
                    <div>
                      <p className="text-[14px] font-bold">December 2026 availability at a glance</p>
                      <p className="mt-0.5 text-[12.5px] text-ink-500">
                        {filtered.filter((p) => p.availability?.acceptingLastMinute).length} of {filtered.length}{' '}
                        professionals are still accepting last-minute bookings for the festive season.
                      </p>
                    </div>
                  </div>
                  <div className="min-w-[200px] flex-1">
                    <ProgressBar
                      value={
                        filtered.length
                          ? (filtered.filter((p) => p.availability?.acceptingLastMinute).length / filtered.length) * 100
                          : 0
                      }
                      showValue
                      label="Open to last-minute bookings"
                    />
                  </div>
                </div>
              </Card>
            )}

            {!isClient && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-200 bg-gold-50 px-5 py-4">
                <p className="text-[13.5px] font-semibold text-gold-900">
                  Are you an entertainment professional? Join StageLink to advertise your services and receive
                  bookings.
                </p>
                <Button size="sm" to="/register" state={{ role: 'provider' }} icon={Sparkles}>
                  Register as Provider
                </Button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
