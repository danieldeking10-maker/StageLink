import { Link } from 'react-router-dom'
import { BadgeCheck, Clock, Heart, MapPin, Star } from 'lucide-react'
import { Badge, Button, Card } from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { cn, ghsShort } from '@/lib/utils'

export function ProviderCard({ provider, onBook, compact = false }) {
  const { savedIds, toggleSaved } = useApp()
  const saved = savedIds.includes(provider.id)
  const topBadge = provider.badges?.[0]

  return (
    <Card padded={false} className="group overflow-hidden transition hover:shadow-[var(--shadow-lift)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-plum-900">
        <img
          src={provider.cover || provider.avatar}
          alt={provider.name}
          loading="lazy"
          className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-plum-950/70 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone="dark">{provider.serviceType}</Badge>
          {topBadge && <Badge tone="gold">{topBadge}</Badge>}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            toggleSaved(provider.id)
          }}
          className={cn(
            'absolute right-3 top-3 grid size-8 place-items-center rounded-full backdrop-blur transition',
            saved ? 'bg-gold-500 text-plum-950' : 'bg-plum-950/45 text-white hover:bg-plum-950/70',
          )}
          aria-label={saved ? 'Remove from saved' : 'Save performer'}
        >
          <Heart className={cn('size-4', saved && 'fill-plum-950')} />
        </button>
        <div className="absolute inset-x-3 bottom-2.5 flex items-center gap-2 text-white">
          <img
            src={provider.avatar}
            alt=""
            loading="lazy"
            className="size-9 rounded-full border-2 border-white/70 object-cover"
          />
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate text-[13.5px] font-bold">
              {provider.name}
              {provider.verified && <BadgeCheck className="size-3.5 shrink-0 text-gold-300" />}
            </p>
            <p className="truncate text-[11px] text-white/75">{provider.tagline}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-ink-900">
            <Star className="size-3.5 fill-gold-500 text-gold-500" />
            {provider.rating.toFixed(1)}
            <span className="font-medium text-ink-500">({provider.reviewCount})</span>
          </span>
          {provider.verified && (
            <Badge tone="green" icon={BadgeCheck} className="text-[10.5px]">
              Verified
            </Badge>
          )}
        </div>

        <ul className="space-y-1.5 text-[12px] text-ink-600">
          <li className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-plum-600" />
            {provider.city}
            {provider.travel && <span className="text-ink-400">· Willing to travel</span>}
          </li>
          <li className="flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0 text-plum-600" />
            Responds {provider.stats.responseTime}
          </li>
        </ul>

        {!compact && (
          <div className="flex flex-wrap gap-1.5">
            {provider.highlights?.slice(0, 2).map((h) => (
              <Badge key={h} tone="grey" className="text-[10.5px]">
                {h}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-end justify-between gap-2 border-t border-cream-200 pt-3">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-wide text-ink-400">Starting at</p>
            <p className="text-[15px] font-extrabold text-ink-900">
              {ghsShort(provider.startingPrice)}
              <span className="text-[11.5px] font-medium text-ink-500"> / event</span>
            </p>
          </div>
          {onBook ? (
            <Button size="sm" onClick={() => onBook(provider)}>
              View Profile &amp; Book
            </Button>
          ) : (
            <Button size="sm" to={`/providers/${provider.slug}`}>
              View Profile &amp; Book
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

export function ProviderRow({ provider }) {
  return (
    <Link
      to={`/providers/${provider.slug}`}
      className="flex items-center gap-3 rounded-xl border border-cream-300 bg-white p-3 transition hover:border-plum-200 hover:shadow-[var(--shadow-soft)]"
    >
      <img src={provider.avatar} alt="" loading="lazy" className="size-12 shrink-0 rounded-xl object-cover" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 truncate text-[13.5px] font-bold">
          {provider.name}
          {provider.verified && <BadgeCheck className="size-3.5 text-gold-600" />}
        </p>
        <p className="truncate text-[11.5px] text-ink-500">{provider.serviceType} · {provider.city}</p>
        <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-ink-700">
          <Star className="size-3 fill-gold-500 text-gold-500" />
          {provider.rating.toFixed(1)}
          <span className="font-medium text-ink-400">({provider.reviewCount})</span>
        </p>
      </div>
      <span className="shrink-0 text-right">
        <span className="block text-[10.5px] text-ink-400">from</span>
        <span className="block text-[12.5px] font-extrabold">{ghsShort(provider.startingPrice)}</span>
      </span>
    </Link>
  )
}
