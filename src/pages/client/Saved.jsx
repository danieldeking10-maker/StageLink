import { useMemo, useState } from 'react'
import { Heart, MapPin, SlidersHorizontal, Sparkles, Star } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  PageHeader,
  SectionCard,
  Stars,
  Switch,
} from '@/components/ui'
import { ProviderCard } from '@/components/feature/ProviderCard'
import { useApp } from '@/context/AppContext'
import { providers } from '@/data/mock'
import { ghsShort } from '@/lib/utils'

export default function Saved() {
  const { savedIds } = useApp()
  const [compare, setCompare] = useState(false)

  const saved = useMemo(
    () => savedIds.map((id) => providers.find((p) => p.id === id)).filter(Boolean),
    [savedIds],
  )

  const columns = [
    {
      key: 'name',
      header: 'Performer',
      render: (p) => (
        <div className="flex items-center gap-2.5">
          <img src={p.avatar} alt="" className="size-9 rounded-lg object-cover" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-ink-900">{p.name}</p>
            <p className="truncate text-[11px] text-ink-500">{p.tagline}</p>
          </div>
        </div>
      ),
    },
    { key: 'serviceType', header: 'Category' },
    {
      key: 'city',
      header: 'City',
      render: (p) => (
        <span className="inline-flex items-center gap-1 text-ink-700">
          <MapPin className="size-3.5 text-plum-600" />
          {p.city}
        </span>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (p) => <Stars value={p.rating} showValue count={p.reviewCount} />,
    },
    {
      key: 'startingPrice',
      header: 'Starting price',
      align: 'right',
      render: (p) => <span className="font-bold text-ink-900">{ghsShort(p.startingPrice)}</span>,
    },
    {
      key: 'travel',
      header: 'Travel',
      render: (p) =>
        p.travel ? (
          <Badge tone="green" dot>
            {p.travelRadiusKm} km
          </Badge>
        ) : (
          <Badge tone="grey">Local only</Badge>
        ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Saved Performers"
        title="Your Saved Performers"
        description="Keep your favourite acts close. Compare them side by side before you book."
        breadcrumb={[{ label: 'Client Dashboard', to: '/client' }, { label: 'Saved Performers' }]}
        actions={
          saved.length > 0 && (
            <div className="flex items-center gap-3 rounded-xl border border-cream-300 bg-white px-3.5 py-2.5">
              <SlidersHorizontal className="size-4 text-plum-700" />
              <Switch checked={compare} onChange={setCompare} label="Compare providers" />
            </div>
          )
        }
      />

      {saved.length === 0 ? (
        <Card padded={false}>
          <EmptyState
            icon={Heart}
            title="No saved performers yet"
            description="Tap the heart on any performer to save them here and build your shortlist for upcoming events."
            action={
              <Button to="/explore" icon={Sparkles}>
                Explore talent
              </Button>
            }
          />
        </Card>
      ) : compare ? (
        <SectionCard
          title="Compare providers"
          subtitle={`${saved.length} saved performers side by side`}
          icon={SlidersHorizontal}
          bodyClassName="p-0"
        >
          <DataTable columns={columns} rows={saved} empty="No performers to compare." />
        </SectionCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {saved.map((p) => (
            <ProviderCard key={p.id} provider={p} />
          ))}
        </div>
      )}

      {saved.length > 0 && !compare && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[13px] text-ink-600">
            <Star className="size-4 fill-gold-500 text-gold-500" />
            Tip: switch on compare mode to weigh ratings, prices and travel radius at a glance.
          </p>
          <Button variant="outline" size="sm" onClick={() => setCompare(true)}>
            Compare now
          </Button>
        </Card>
      )}
    </div>
  )
}
