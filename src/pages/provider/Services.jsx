import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Clock,
  Eye,
  GripVertical,
  Image,
  ImagePlus,
  Link2,
  MonitorPlay,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Video,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  InfoNote,
  Input,
  Modal,
  SectionCard,
  Tabs,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { ghs, ghsShort, img, pluralize } from '@/lib/utils'

const PHOTO_PROMPTS = [
  'Ghanaian highlife band performing on an outdoor stage at golden hour, wide shot',
  'brass section close up during live highlife performance, warm stage lights',
  'six piece band in matching kente-inspired outfits, promotional group photo',
  'wedding reception dance floor with live band on stage, guests dancing',
  'corporate gala stage setup with line array speakers and uplighting, Accra',
  'drummer mid-performance with drumsticks raised, motion blur, stage lights',
  'band leader playing guitar and singing into microphone, portrait',
  'saxophonist performing under blue and gold stage lighting, close up',
  'full band silhouette against bright concert lighting, crowd in foreground',
  'sound check at a beach resort venue, palm trees and PA system',
  'keyboardist and bassist during a slow highlife ballad, intimate lighting',
  'band taking a bow at the end of a festival set, applause, wide stage shot',
]

export default function ProviderServices() {
  const { providerAccount, pushToast } = useApp()

  const [tab, setTab] = useState('services')
  const [services, setServices] = useState(() => providerAccount?.services?.map((s) => ({ ...s })) || [])
  const [gallery, setGallery] = useState(() => providerAccount?.gallery?.map((g) => ({ ...g, views: 1200 + Math.round(Math.random() * 4000) })) || [])
  const [photos, setPhotos] = useState(() =>
    PHOTO_PROMPTS.map((p, i) => ({ id: `ph${i + 1}`, prompt: p, src: img(p, 'landscape_4_3') })),
  )
  const [coverId, setCoverId] = useState('ph1')
  const [addOpen, setAddOpen] = useState(false)
  const [youtube, setYoutube] = useState('')

  const [draft, setDraft] = useState({ name: '', description: '', duration: '', price: '', deposit: '40' })

  const tabs = [
    { value: 'services', label: 'Services & Packages', count: services.length },
    { value: 'photos', label: 'Photos', count: photos.length },
    { value: 'videos', label: 'Videos', count: gallery.length },
  ]

  const fromPrice = useMemo(
    () => (services.length ? Math.min(...services.map((s) => Number(s.price) || 0)) : providerAccount?.startingPrice || 0),
    [services, providerAccount],
  )
  const popular = services.find((s) => s.popular)

  function deleteService(id) {
    setServices((prev) => prev.filter((s) => s.id !== id))
    pushToast({ title: 'Package removed', description: 'The service is no longer listed on your profile.' })
  }

  function addService() {
    setServices((prev) => [
      ...prev,
      {
        id: `s${Date.now()}`,
        name: draft.name || 'New package',
        description: draft.description,
        duration: draft.duration || 'Per event',
        price: Number(draft.price) || 0,
        popular: false,
      },
    ])
    pushToast({ title: 'Package added', description: `${draft.name || 'New package'} is now live on your listing.` })
    setDraft({ name: '', description: '', duration: '', price: '', deposit: '40' })
    setAddOpen(false)
  }

  return (
    <div className="space-y-5">
      <InfoNote tone="plum" icon={Image}>
        <strong>Media limits:</strong> you can upload up to 30 photos and 20 performance videos. Profiles with
        at least 8 photos and 3 videos get 2× more enquiries.
      </InfoNote>

      {/* Package summary strip */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-cream-300 bg-white px-5 py-4 shadow-[var(--shadow-soft)]">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl bg-gold-100 text-gold-700">
            <Sparkles className="size-5" />
          </span>
          <div>
            <p className="text-[13px] font-bold text-ink-900">
              {services.length} {pluralize(services.length, 'package')}
            </p>
            <p className="text-[11.5px] text-ink-500">From {ghsShort(fromPrice)} per event</p>
          </div>
        </div>
        <span className="hidden h-8 w-px bg-cream-200 sm:block" />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">Most popular</p>
          <p className="truncate text-[13px] font-bold text-ink-900">{popular?.name || '—'}</p>
        </div>
        <div className="ml-auto flex items-center gap-3 text-[12px] text-ink-600">
          <span className="inline-flex items-center gap-1.5">
            <Image className="size-4 text-plum-600" /> {photos.length} photos
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Video className="size-4 text-plum-600" /> {gallery.length} videos
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-5">
          <Tabs tabs={tabs} value={tab} onChange={setTab} />

          {/* ------------------------- Services ------------------------- */}
          {tab === 'services' && (
            <div className="space-y-4">
              {services.length ? (
                services.map((s) => (
                  <Card key={s.id} className="animate-rise">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[15px] font-extrabold text-ink-900">{s.name}</h3>
                          {s.popular && (
                            <Badge tone="gold" icon={Star}>
                              Popular
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-600">{s.description}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Pencil}
                          onClick={() =>
                            pushToast({ title: 'Edit package', description: `Editing “${s.name}”.` })
                          }
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Trash2}
                          onClick={() => deleteService(s.id)}
                          className="text-rose-600 hover:bg-rose-50"
                          aria-label={`Delete ${s.name}`}
                        />
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-cream-100 pt-3 text-[12.5px]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-ink-800">
                        <Clock className="size-4 text-plum-600" /> {s.duration}
                      </span>
                      <span className="font-extrabold text-ink-900">{ghs(s.price)}</span>
                    </div>
                  </Card>
                ))
              ) : (
                <Card>
                  <EmptyState
                    icon={Sparkles}
                    title="No packages yet"
                    description="Add your first service package so clients know what you offer."
                  />
                </Card>
              )}
              <Button icon={Plus} onClick={() => setAddOpen(true)}>
                Add package
              </Button>
            </div>
          )}

          {/* ------------------------- Photos ------------------------- */}
          {tab === 'photos' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[11.5px] text-ink-500">
                <GripVertical className="size-4" />
                Drag a photo to re-order. The first photo is your profile cover.
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((p) => (
                  <div
                    key={p.id}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-cream-300 bg-plum-900"
                  >
                    <img src={p.src} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
                    {coverId === p.id && (
                      <span className="absolute left-2 top-2">
                        <Badge tone="gold" icon={Star}>
                          Cover
                        </Badge>
                      </span>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-plum-950/55 opacity-0 backdrop-blur-[1px] transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => setCoverId(p.id)}
                        className="grid size-9 place-items-center rounded-lg bg-white/90 text-plum-800 transition hover:bg-white"
                        aria-label="Set as cover"
                      >
                        <ImagePlus className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotos((prev) => prev.filter((x) => x.id !== p.id))
                          pushToast({ tone: 'red', title: 'Photo deleted', description: 'The image was removed from your gallery.' })
                        }}
                        className="grid size-9 place-items-center rounded-lg bg-white/90 text-rose-600 transition hover:bg-white"
                        aria-label="Delete photo"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => pushToast({ title: 'Upload photos', description: 'Select images to add to your gallery.' })}
                  className="grid aspect-[4/3] place-items-center rounded-xl border-2 border-dashed border-cream-300 bg-cream-50 text-ink-500 transition hover:border-gold-400 hover:text-plum-700"
                >
                  <span className="text-center">
                    <Upload className="mx-auto size-5" />
                    <span className="mt-1.5 block text-[12px] font-semibold">Upload photos</span>
                    <span className="block text-[10.5px] text-ink-400">JPG or PNG · up to 30</span>
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ------------------------- Videos ------------------------- */}
          {tab === 'videos' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {gallery.map((v) => (
                  <Card key={v.id} padded={false} className="overflow-hidden">
                    <div className="relative aspect-video bg-plum-900">
                      <img src={v.thumb} alt="" loading="lazy" className="size-full object-cover" />
                      <div className="absolute inset-0 grid place-items-center bg-plum-950/35">
                        <span className="grid size-11 place-items-center rounded-full bg-white/90 text-plum-800">
                          <Play className="size-5 fill-plum-800" />
                        </span>
                      </div>
                      <span className="absolute bottom-2 right-2 rounded-md bg-plum-950/75 px-1.5 py-0.5 text-[10.5px] font-semibold text-white">
                        {v.duration}
                      </span>
                    </div>
                    <div className="p-3.5">
                      <p className="truncate text-[13px] font-bold text-ink-900">{v.title}</p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[11.5px] text-ink-500">
                          <Eye className="size-3.5" /> {v.views?.toLocaleString('en-GH')} views
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => pushToast({ title: 'Edit video', description: `Editing “${v.title}”.` })}
                            className="grid size-7 place-items-center rounded-lg text-ink-500 transition hover:bg-cream-200"
                            aria-label="Edit video"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setGallery((prev) => prev.filter((x) => x.id !== v.id))
                              pushToast({ tone: 'red', title: 'Video deleted', description: 'The performance video was removed.' })
                            }}
                            className="grid size-7 place-items-center rounded-lg text-rose-600 transition hover:bg-rose-50"
                            aria-label="Delete video"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => pushToast({ title: 'Upload video', description: 'Select a performance video to upload.' })}
                  className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-cream-300 bg-cream-50 px-4 py-8 text-ink-500 transition hover:border-gold-400 hover:text-plum-700"
                >
                  <MonitorPlay className="size-6" />
                  <span className="mt-2 text-[12.5px] font-semibold">Upload performance video</span>
                  <span className="text-[10.5px] text-ink-400">MP4 · up to 500 MB · max 20 videos</span>
                </button>
                <div className="rounded-xl border border-cream-300 bg-white p-4">
                  <p className="flex items-center gap-2 text-[12.5px] font-bold text-ink-800">
                    <Link2 className="size-4 text-plum-600" /> Link YouTube video
                  </p>
                  <Input
                    className="mt-2.5"
                    placeholder="https://youtube.com/watch?v=…"
                    value={youtube}
                    onChange={(e) => setYoutube(e.target.value)}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2.5"
                    icon={Plus}
                    onClick={() => {
                      if (!youtube.trim()) return
                      pushToast({ title: 'YouTube video linked', description: 'The video will appear after review.' })
                      setYoutube('')
                    }}
                  >
                    Add link
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <SectionCard title="Profile Preview" subtitle="How clients see your listing" icon={Eye}>
            <div className="overflow-hidden rounded-xl border border-cream-300">
              <div className="relative aspect-[4/3] bg-plum-900">
                <img
                  src={photos.find((p) => p.id === coverId)?.src || providerAccount?.cover}
                  alt=""
                  className="size-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-plum-950/70 to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 text-white">
                  <img src={providerAccount?.avatar} alt="" className="size-9 rounded-full border-2 border-white/70 object-cover" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 truncate text-[13px] font-bold">
                      {providerAccount?.name}
                      <BadgeCheck className="size-3.5 text-gold-300" />
                    </p>
                    <p className="truncate text-[10.5px] text-white/75">{providerAccount?.tagline}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 p-3.5">
                <p className="inline-flex items-center gap-1 text-[12.5px] font-bold text-ink-900">
                  <Star className="size-3.5 fill-gold-500 text-gold-500" />
                  {providerAccount?.rating?.toFixed(1)}
                  <span className="font-medium text-ink-500">({providerAccount?.reviewCount})</span>
                </p>
                <p className="text-[11.5px] text-ink-500">
                  {providerAccount?.serviceType} · {providerAccount?.city}
                </p>
                <p className="pt-1 text-[10.5px] font-semibold uppercase tracking-wide text-ink-400">
                  Starting at
                </p>
                <p className="text-[15px] font-extrabold text-ink-900">{ghsShort(fromPrice)}</p>
                <Button fullWidth size="sm" className="mt-1">
                  Request Booking
                </Button>
              </div>
            </div>
            <InfoNote tone="gold" icon={Sparkles} className="mt-4">
              A complete listing with recent performance media converts 3× better.
            </InfoNote>
          </SectionCard>
        </div>
      </div>

      {/* Add package modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add service package"
        subtitle="Define a bookable package for your listing"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button icon={Plus} onClick={addService}>
              Add package
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Package name" required>
            <Input
              placeholder="e.g. Premium Gala Package"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </Field>
          <Field label="Description" required>
            <Textarea
              rows={3}
              placeholder="What's included — band size, PA system, lighting, duration…"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Duration" required>
              <Input
                placeholder="e.g. 3 Hours"
                value={draft.duration}
                onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
              />
            </Field>
            <Field label="Price (GHS)" required>
              <Input
                type="number"
                placeholder="6500"
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: e.target.value })}
              />
            </Field>
            <Field label="Deposit %" required>
              <Select value={draft.deposit} onChange={(e) => setDraft({ ...draft, deposit: e.target.value })}>
                {[20, 30, 40, 50, 100].map((d) => (
                  <option key={d} value={d}>
                    {d}%
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </Modal>
    </div>
  )
}
