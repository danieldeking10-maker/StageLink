import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  MessageSquare,
  ShieldCheck,
  Star,
  ThumbsUp,
  Upload,
  Zap,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  InfoNote,
  Modal,
  ProgressBar,
  SectionCard,
  Stars,
  StatusPill,
  Tabs,
  Textarea,
} from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { providerKpis } from '@/data/mock'
import { formatDate, img } from '@/lib/utils'

function buildSeedReviews(account) {
  const base = (account?.reviews || []).map((r) => ({ ...r, replied: false, reply: '' }))
  return [
    ...base,
    {
      id: 'rx3',
      client: 'Akosua Frimpong',
      avatar: img('Ghanaian woman portrait, elegant, natural smile, headshot', 'square'),
      rating: 4,
      date: '2026-11-02',
      service: 'Premium Gala Package',
      verified: true,
      replied: false,
      reply: '',
      text: 'Great energy and a polished set. Setup took a little longer than planned on the outdoor stage.',
    },
    {
      id: 'rx4',
      client: 'Kwabena Osei',
      avatar: img('Ghanaian man portrait, glasses, business suit, headshot', 'square'),
      rating: 5,
      date: '2026-10-20',
      service: 'Standard Function Set',
      verified: true,
      replied: true,
      reply: 'Thank you Kwabena — always a pleasure playing for your family celebrations!',
      text: 'The brass section was the highlight of our night. Faultless from sound check to the last song.',
    },
    {
      id: 'rx5',
      client: 'Efua Darko',
      avatar: img('Ghanaian woman portrait with braids, warm smile, studio headshot', 'square'),
      rating: 3,
      date: '2026-10-05',
      service: 'Standard Function Set',
      verified: true,
      replied: false,
      reply: '',
      text: 'Good performance overall, but the second set started later than we had agreed in the contract.',
    },
  ]
}

const BADGES = [
  {
    key: 'verified',
    label: 'Verified Provider',
    icon: ShieldCheck,
    earned: true,
    requirement: 'Identity (Ghana Card) and business details verified.',
  },
  {
    key: 'top',
    label: 'Top Rated',
    icon: Star,
    earned: false,
    requirement: 'Maintain a 4.9★ average across 100+ reviews.',
  },
  {
    key: 'fast',
    label: 'Fast Responder',
    icon: Zap,
    earned: true,
    requirement: 'Reply to 95% of enquiries within 2 hours.',
  },
  {
    key: 'fifty',
    label: '50+ Bookings',
    icon: ThumbsUp,
    earned: true,
    requirement: 'Complete 50 confirmed bookings on StageLink.',
  },
]

export default function ProviderReviews() {
  const { providerAccount, pushToast } = useApp()

  const [reviews, setReviews] = useState(() => buildSeedReviews(providerAccount))
  const [tab, setTab] = useState('all')
  const [replyTarget, setReplyTarget] = useState(null)
  const [replyText, setReplyText] = useState('')

  const distribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    reviews.forEach((r) => {
      counts[r.rating] = (counts[r.rating] || 0) + 1
    })
    const total = reviews.length || 1
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star],
      pct: Math.round((counts[star] / total) * 100),
    }))
  }, [reviews])

  const unansweredCount = reviews.filter((r) => !r.replied).length
  const tabs = [
    { value: 'all', label: 'All', count: reviews.length },
    { value: '5', label: '5\u2605', count: reviews.filter((r) => r.rating === 5).length },
    { value: '4', label: '4\u2605', count: reviews.filter((r) => r.rating === 4).length },
    { value: '3', label: '3\u2605', count: reviews.filter((r) => r.rating === 3).length },
    { value: 'unanswered', label: 'Unanswered', count: unansweredCount },
  ]

  const filtered = useMemo(() => {
    if (tab === 'all') return reviews
    if (tab === 'unanswered') return reviews.filter((r) => !r.replied)
    return reviews.filter((r) => r.rating === Number(tab))
  }, [reviews, tab])

  function submitReply() {
    if (!replyTarget) return
    setReviews((prev) =>
      prev.map((r) => (r.id === replyTarget.id ? { ...r, replied: true, reply: replyText.trim() } : r)),
    )
    pushToast({ title: 'Reply posted', description: `Your public reply to ${replyTarget.client} is now live.` })
    setReplyTarget(null)
    setReplyText('')
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      {/* LEFT — reviews */}
      <div className="min-w-0 space-y-5">
        {/* Header stat block */}
        <Card className="flex flex-wrap items-center gap-6">
          <div className="text-center">
            <p className="font-display text-[46px] font-extrabold leading-none text-ink-900">
              {providerKpis.rating.toFixed(2)}
            </p>
            <Stars value={providerKpis.rating} size="lg" className="mt-2" />
            <p className="mt-1.5 text-[12px] text-ink-500">{providerKpis.reviewCount} reviews</p>
          </div>
          <div className="min-w-[220px] flex-1 space-y-2">
            {distribution.map((d) => (
              <div key={d.star} className="flex items-center gap-3">
                <span className="flex w-10 shrink-0 items-center gap-0.5 text-[12px] font-semibold text-ink-600">
                  {d.star}
                  <Star className="size-3 fill-gold-500 text-gold-500" />
                </span>
                <ProgressBar value={d.pct} tone={d.star >= 4 ? 'gold' : 'plum'} className="flex-1" />
                <span className="w-10 shrink-0 text-right text-[11.5px] text-ink-500">{d.pct}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Tabs tabs={tabs} value={tab} onChange={setTab} />

        {filtered.length ? (
          <div className="space-y-4">
            {filtered.map((r) => (
              <Card key={r.id} className="animate-rise">
                <div className="flex items-start gap-3">
                  <Avatar src={r.avatar} name={r.client} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="flex items-center gap-1.5 text-[13.5px] font-bold text-ink-900">
                          {r.client}
                          {r.verified && <BadgeCheck className="size-3.5 text-gold-600" />}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-ink-500">
                          {r.service} · {formatDate(r.date)}
                        </p>
                      </div>
                      <Stars value={r.rating} />
                    </div>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-ink-700">{r.text}</p>

                    {r.replied && r.reply && (
                      <div className="mt-3 rounded-xl border-l-[3px] border-plum-400 bg-plum-50/70 px-3.5 py-2.5">
                        <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-plum-800">
                          <MessageSquare className="size-3.5" /> Your reply
                        </p>
                        <p className="mt-1 text-[12.5px] text-ink-700">{r.reply}</p>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-cream-100 pt-3">
                      {!r.replied && (
                        <Button
                          variant="outline"
                          size="sm"
                          icon={MessageSquare}
                          onClick={() => {
                            setReplyTarget(r)
                            setReplyText('')
                          }}
                        >
                          Reply publicly
                        </Button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          pushToast({
                            tone: 'amber',
                            title: 'Review reported',
                            description: 'Our moderation team will review this report within 48 hours.',
                          })
                        }
                        className="text-[12px] font-semibold text-ink-400 underline-offset-2 hover:text-rose-600 hover:underline"
                      >
                        Report review
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <EmptyState
              icon={Star}
              title="No reviews here"
              description="There are no reviews matching this filter yet."
            />
          </Card>
        )}
      </div>

      {/* RIGHT — verification */}
      <div className="space-y-5">
        <SectionCard title="Verification & Badges" subtitle="Achievements unlocked on StageLink" icon={ShieldCheck}>
          <ul className="space-y-3">
            {BADGES.map((b) => {
              const Icon = b.icon
              return (
                <li
                  key={b.key}
                  className={
                    b.earned
                      ? 'flex items-start gap-3 rounded-xl border border-gold-200 bg-gold-50/60 px-3.5 py-3'
                      : 'flex items-start gap-3 rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-3'
                  }
                >
                  <span
                    className={
                      b.earned
                        ? 'grid size-9 shrink-0 place-items-center rounded-lg bg-gold-500 text-plum-950'
                        : 'grid size-9 shrink-0 place-items-center rounded-lg bg-cream-200 text-ink-400'
                    }
                  >
                    <Icon className="size-4" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[13px] font-bold text-ink-900">
                      {b.label}
                      {b.earned ? (
                        <Badge tone="green" icon={CheckCircle2}>
                          Earned
                        </Badge>
                      ) : (
                        <Badge tone="grey" icon={Lock}>
                          Locked
                        </Badge>
                      )}
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500">{b.requirement}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </SectionCard>

        <SectionCard title="Submit Documents for Verification" icon={FileText} bodyClassName="p-4">
          <div className="space-y-2.5">
            {[
              { label: 'Ghana Card', status: 'approved', statusLabel: 'Approved' },
              { label: 'Business registration certificate', status: 'approved', statusLabel: 'Approved' },
              { label: 'Public liability insurance', status: 'pending', statusLabel: 'Under review' },
            ].map((doc) => (
              <div
                key={doc.label}
                className="flex items-center gap-3 rounded-xl border border-cream-200 px-3.5 py-3"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-cream-100 text-plum-700">
                  <Building2 className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-bold text-ink-900">{doc.label}</p>
                  <div className="mt-0.5">
                    <StatusPill status={doc.status} label={doc.statusLabel} />
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Upload}
                  onClick={() => pushToast({ title: 'Upload document', description: `Select a file for ${doc.label}.` })}
                  aria-label={`Upload ${doc.label}`}
                />
              </div>
            ))}
          </div>
          <InfoNote tone="green" icon={Clock} className="mt-4">
            Your verification is in good standing. One document is under review and typically clears within 24 hours.
          </InfoNote>
        </SectionCard>
      </div>

      {/* Reply modal */}
      <Modal
        open={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        title="Reply publicly"
        subtitle={replyTarget ? `Replying to ${replyTarget.client}` : ''}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setReplyTarget(null)}>
              Cancel
            </Button>
            <Button icon={MessageSquare} onClick={submitReply}>
              Post reply
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {replyTarget && (
            <div className="rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-3">
              <Stars value={replyTarget.rating} />
              <p className="mt-1.5 text-[12.5px] italic leading-relaxed text-ink-700">“{replyTarget.text}”</p>
            </div>
          )}
          <Textarea
            rows={4}
            placeholder="Write a professional, appreciative reply…"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <p className="text-[11.5px] text-ink-500">
            Replies are public and appear directly under the review on your profile.
          </p>
        </div>
      </Modal>
    </div>
  )
}
