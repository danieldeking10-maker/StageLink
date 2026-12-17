import { useState } from 'react'
import { MessageSquare, Sparkles, Star, ThumbsUp } from 'lucide-react'
import {
  Button,
  Card,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  SectionCard,
  StatusPill,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { providers } from '@/data/mock'
import { cn, formatDate, ghs } from '@/lib/utils'

function StarPicker({ value, onChange, size = 'lg' }) {
  const [hover, setHover] = useState(0)
  const dim = size === 'lg' ? 'size-8' : 'size-6'
  return (
    <div className="flex items-center gap-1.5" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= (hover || value)
        return (
          <button
            key={i}
            type="button"
            onClick={() => onChange(i)}
            onMouseEnter={() => setHover(i)}
            className="transition focus-ring rounded"
            aria-label={`${i} star${i > 1 ? 's' : ''}`}
          >
            <Star className={cn(dim, filled ? 'fill-gold-500 text-gold-500' : 'fill-cream-200 text-cream-300')} />
          </button>
        )
      })}
    </div>
  )
}

export default function ClientReviews() {
  const { myBookings, client, pushToast } = useApp()
  const [target, setTarget] = useState(null)
  const [rating, setRating] = useState(0)
  const [asDescribed, setAsDescribed] = useState(0)
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const awaiting = myBookings.filter((b) => b.status === 'completed')

  const published = [
    {
      id: 'pr1',
      providerName: 'The Highlife Kings',
      providerAvatar: providers[1].avatar,
      rating: 5,
      date: '2026-11-30',
      service: 'Premium Gala Package',
      text: 'Absolute professionals. The brass section lifted the entire evening and every request was handled with care.',
      response: 'Thank you Nana — it was an honour to play for your celebration. See you at the next one!',
    },
    {
      id: 'pr2',
      providerName: 'Ama Boateng',
      providerAvatar: providers[0].avatar,
      rating: 5,
      date: '2026-11-14',
      service: 'Full 6-Piece Live Band',
      text: 'Beautiful voice, flawless sound and incredible crowd engagement throughout the night.',
    },
    {
      id: 'pr3',
      providerName: 'DJ Kojo Vibe',
      providerAvatar: providers[2].avatar,
      rating: 4,
      date: '2026-11-02',
      service: 'Corporate DJ + MC',
      text: 'Great energy and a seamless setup. Would book again for our next corporate event.',
    },
  ]

  const avgGiven = published.reduce((s, r) => s + r.rating, 0) / published.length

  function close() {
    setTarget(null)
    setRating(0)
    setAsDescribed(0)
    setText('')
    setError('')
  }

  function submit() {
    if (rating === 0) {
      setError('Please choose an overall rating.')
      return
    }
    pushToast({
      tone: 'green',
      title: 'Review published',
      description: `Thanks ${client.name.split(' ')[0]}! Your feedback for ${target.providerName} is now live.`,
    })
    close()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reviews & Feedback"
        title="Reviews & Feedback"
        description="Share your experience to help other clients book with confidence."
        breadcrumb={[{ label: 'Client Dashboard', to: '/client' }, { label: 'Reviews & Feedback' }]}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* ------------------------ Awaiting your review ------------------------ */}
          <SectionCard
            title="Awaiting your review"
            subtitle="Celebrate the performers who delivered"
            icon={Star}
          >
            {awaiting.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="You are all caught up"
                description="Once one of your bookings is completed you can leave a review here."
              />
            ) : (
              <ul className="space-y-3">
                {awaiting.map((b) => (
                  <li
                    key={b.id}
                    className="flex flex-wrap items-center gap-3 rounded-2xl border border-cream-300 bg-cream-50 p-3.5"
                  >
                    <img
                      src={providers.find((p) => p.id === b.providerId)?.avatar}
                      alt={b.providerName}
                      className="size-12 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-bold text-ink-900">{b.providerName}</p>
                      <p className="truncate text-[12px] text-ink-500">
                        {b.serviceName} · {formatDate(b.eventDate)}
                      </p>
                    </div>
                    <StatusPill status="completed" label="Completed" />
                    <Button size="sm" icon={MessageSquare} onClick={() => setTarget(b)}>
                      Rate &amp; review
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          {/* ------------------------ Your published reviews --------------------- */}
          <SectionCard
            title="Your published reviews"
            subtitle={`${published.length} reviews shared`}
            icon={MessageSquare}
          >
            <ul className="space-y-4">
              {published.map((r) => (
                <li key={r.id} className="rounded-2xl border border-cream-300 p-4">
                  <div className="flex items-start gap-3">
                    <img src={r.providerAvatar} alt="" className="size-10 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[13.5px] font-bold text-ink-900">{r.providerName}</p>
                        <span className="text-[11.5px] text-ink-400">{formatDate(r.date)}</span>
                      </div>
                      <p className="text-[11.5px] text-ink-500">{r.service}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="flex">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star
                              key={i}
                              className={cn(
                                'size-3.5',
                                i <= r.rating ? 'fill-gold-500 text-gold-500' : 'fill-cream-200 text-cream-300',
                              )}
                            />
                          ))}
                        </span>
                        <span className="text-[11.5px] font-semibold text-ink-500">by {client.name}</span>
                      </div>
                      <p className="mt-2 text-[13px] leading-relaxed text-ink-700">{r.text}</p>
                      {r.response && (
                        <div className="mt-3 rounded-xl border-l-2 border-plum-400 bg-plum-50 px-3 py-2">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-plum-700">
                            {r.providerName} replied
                          </p>
                          <p className="mt-0.5 text-[12.5px] text-ink-700">{r.response}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        {/* ------------------------- Reviewer reputation ------------------------ */}
        <aside className="lg:col-span-1">
          <Card className="lg:sticky lg:top-24">
            <div className="flex items-center gap-3">
              <img src={client.avatar} alt={client.name} className="size-14 rounded-2xl object-cover" />
              <div>
                <p className="text-[15px] font-bold text-ink-900">{client.name}</p>
                <p className="text-[12px] text-ink-500">Member since {formatDate(client.since)}</p>
              </div>
            </div>

            <p className="mt-5 text-[12px] font-bold uppercase tracking-wide text-ink-500">
              Your reviewer reputation
            </p>
            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-cream-300 bg-cream-50 p-3.5">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-ink-600">
                  <Star className="size-4 fill-gold-500 text-gold-500" /> Average rating given
                </span>
                <span className="text-[15px] font-extrabold text-ink-900">{avgGiven.toFixed(1)}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-cream-300 bg-cream-50 p-3.5">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-ink-600">
                  <MessageSquare className="size-4 text-plum-600" /> Reviews written
                </span>
                <span className="text-[15px] font-extrabold text-ink-900">{published.length}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-cream-300 bg-cream-50 p-3.5">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-ink-600">
                  <ThumbsUp className="size-4 text-emerald-600" /> Helpful votes
                </span>
                <span className="text-[15px] font-extrabold text-ink-900">37</span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-gold-200 bg-gold-50 p-3.5 text-[12px] leading-relaxed text-gold-800">
              Detailed, honest reviews earn you a trusted reviewer badge and priority support on disputes.
            </div>
          </Card>
        </aside>
      </div>

      {/* ------------------------------- Review modal --------------------------- */}
      <Modal
        open={!!target}
        onClose={close}
        title="Rate & review"
        subtitle={target ? `${target.providerName} · ${target.code}` : ''}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button icon={Star} onClick={submit}>
              Publish review
            </Button>
          </div>
        }
      >
        {target && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-2xl border border-cream-300 bg-cream-50 p-3.5">
              <img
                src={providers.find((p) => p.id === target.providerId)?.avatar}
                alt={target.providerName}
                className="size-11 rounded-xl object-cover"
              />
              <div>
                <p className="text-[13.5px] font-bold text-ink-900">{target.providerName}</p>
                <p className="text-[12px] text-ink-500">
                  {target.serviceName} · {ghs(target.fee)}
                </p>
              </div>
            </div>

            <Field label="Overall rating" required error={error}>
              <StarPicker value={rating} onChange={setRating} />
            </Field>

            <Field label="Service as described">
              <div className="flex items-center gap-3">
                <StarPicker value={asDescribed} onChange={setAsDescribed} size="sm" />
                <span className="text-[12px] text-ink-500">
                  {asDescribed > 0 ? `${asDescribed} / 5` : 'Rate how well it matched the listing'}
                </span>
              </div>
            </Field>

            <Field label="Your review" hint="Share what stood out — punctuality, sound quality, crowd engagement.">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Tell other clients about your experience…"
              />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  )
}
