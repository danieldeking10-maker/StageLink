import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCheck,
  Info,
  MessageSquare,
  Paperclip,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Avatar, Badge, Button, EmptyState, PageHeader } from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'

const FILTERS = [
  { value: 'all', label: 'All conversations' },
  { value: 'unread', label: 'Unread' },
  { value: 'bookings', label: 'Bookings' },
]

const QUICK_REPLIES = {
  client: [
    'Is the 19th of December still available?',
    'What is included in your full band package?',
    'Can you share a few performance videos?',
  ],
  provider: [
    'Thank you — I have received your booking request.',
    'The deposit secures the date in my calendar.',
    'Happy to share a final setlist before the event.',
  ],
}

function clockTime(value) {
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Shared inbox for both client and provider dashboards.
 * Renders direct messaging, booking-related conversations and price enquiries.
 */
export default function Messages({ role = 'client' }) {
  const { threadList, sendMessage, markThreadRead } = useApp()
  const isProvider = role === 'provider'

  const [activeId, setActiveId] = useState(threadList[0]?.id)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [draft, setDraft] = useState('')
  const endRef = useRef(null)

  const threads = useMemo(() => {
    const q = query.trim().toLowerCase()
    return threadList.filter((t) => {
      if (filter === 'unread' && !t.unread) return false
      if (filter === 'bookings' && !/·/.test(t.about || '')) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        (t.about || '').toLowerCase().includes(q) ||
        t.messages.some((m) => m.text.toLowerCase().includes(q))
      )
    })
  }, [threadList, query, filter])

  const active = threadList.find((t) => t.id === activeId) || threads[0]

  useEffect(() => {
    if (active) markThreadRead(active.id)
  }, [active, markThreadRead])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [active?.messages.length, active?.id])

  function handleSend(e) {
    e?.preventDefault()
    const text = draft.trim()
    if (!text || !active) return
    sendMessage(active.id, text)
    setDraft('')
  }

  const unreadTotal = threadList.reduce((sum, t) => sum + (t.unread || 0), 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communication"
        title={isProvider ? 'Messages & Enquiries' : 'Messages'}
        description={
          isProvider
            ? 'Reply to booking-related conversations, answer price enquiries and agree event requirements — all in one inbox.'
            : 'Chat directly with the professionals you hire and keep every booking conversation in one place.'
        }
        actions={
          <div className="flex items-center gap-2">
            <Badge tone={unreadTotal ? 'gold' : 'grey'} icon={MessageSquare}>
              {unreadTotal} unread
            </Badge>
            <Badge tone="plum" icon={ShieldCheck}>
              Encrypted
            </Badge>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        {/* ---------------- Thread list ---------------- */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-[var(--shadow-soft)]">
          <div className="space-y-3 border-b border-cream-200 p-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search conversations…"
                className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 pl-10 pr-3 text-[13px] text-ink-900 placeholder:text-ink-400 focus-ring"
              />
            </div>
            <div className="flex gap-1.5">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold transition',
                    filter === f.value
                      ? 'bg-plum-800 text-gold-100'
                      : 'bg-cream-100 text-ink-600 hover:bg-cream-200',
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[560px] flex-1 divide-y divide-cream-100 overflow-y-auto">
            {threads.length === 0 ? (
              <EmptyState icon={MessageSquare} title="No conversations" description="Try a different search or filter." />
            ) : (
              threads.map((t) => {
                const last = t.messages[t.messages.length - 1]
                const isActive = t.id === active?.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveId(t.id)}
                    className={cn(
                      'flex w-full items-start gap-3 px-4 py-3.5 text-left transition',
                      isActive ? 'bg-plum-50' : 'hover:bg-cream-50',
                    )}
                  >
                    <span className="relative shrink-0">
                      <Avatar src={t.avatar} name={t.name} />
                      {t.online && (
                        <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-white bg-emerald-500" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13.5px] font-bold">{t.name}</span>
                        <span className="shrink-0 text-[10.5px] text-ink-400">{clockTime(t.lastAt)}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] font-semibold text-gold-700">{t.about}</span>
                      <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span className="truncate text-[12px] text-ink-500">{last?.text}</span>
                        {t.unread > 0 && (
                          <span className="grid size-4.5 shrink-0 place-items-center rounded-full bg-gold-500 text-[10px] font-bold text-plum-950">
                            {t.unread}
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* ---------------- Conversation ---------------- */}
        <div className="flex min-h-[560px] flex-col overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-[var(--shadow-soft)]">
          {active ? (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-cream-200 px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="relative shrink-0">
                    <Avatar src={active.avatar} name={active.name} />
                    {active.online && (
                      <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-white bg-emerald-500" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold">{active.name}</p>
                    <p className="truncate text-[11.5px] text-ink-500">
                      {active.online ? 'Online now' : active.role} · {active.about}
                    </p>
                  </div>
                </div>
                <Badge tone="gold">{active.about?.includes('·') ? 'Booking chat' : 'Enquiry'}</Badge>
              </div>

              <div className="flex-1 space-y-3.5 overflow-y-auto bg-cream-50 px-5 py-5">
                {active.messages.map((m) => (
                  <div key={m.id} className={cn('flex', m.fromMe ? 'justify-end' : 'justify-start')}>
                    <div className={cn('max-w-[78%] sm:max-w-[68%]')}>
                      <div
                        className={cn(
                          'rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-[var(--shadow-soft)]',
                          m.fromMe
                            ? 'rounded-br-md bg-plum-800 text-plum-50'
                            : 'rounded-bl-md border border-cream-200 bg-white text-ink-800',
                        )}
                      >
                        {m.text}
                      </div>
                      <p
                        className={cn(
                          'mt-1 flex items-center gap-1 text-[10.5px] text-ink-400',
                          m.fromMe && 'justify-end',
                        )}
                      >
                        {clockTime(m.at)}
                        {m.fromMe && <CheckCheck className="size-3.5 text-emerald-500" />}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>

              <div className="border-t border-cream-200 px-5 py-3.5">
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {QUICK_REPLIES[isProvider ? 'provider' : 'client'].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setDraft(q)}
                      className="rounded-full border border-plum-200 bg-plum-50 px-3 py-1 text-[11.5px] font-medium text-plum-700 transition hover:border-gold-300 hover:bg-gold-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSend} className="flex items-end gap-2">
                  <button
                    type="button"
                    className="grid size-10 shrink-0 place-items-center rounded-xl border border-cream-300 text-ink-500 transition hover:bg-cream-100"
                    aria-label="Attach file"
                  >
                    <Paperclip className="size-4" />
                  </button>
                  <textarea
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) handleSend(e)
                    }}
                    placeholder="Write a message…"
                    className="h-10 max-h-32 flex-1 resize-none rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-[13px] text-ink-900 placeholder:text-ink-400 focus-ring"
                  />
                  <Button type="submit" size="md" icon={Send} disabled={!draft.trim()}>
                    Send
                  </Button>
                </form>
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-400">
                  <Info className="size-3.5" /> Keep payments inside StageLink so they stay escrow-protected.
                </p>
              </div>
            </>
          ) : (
            <EmptyState
              icon={Sparkles}
              title="Select a conversation"
              description="Choose a conversation from the list to read and reply."
            />
          )}
        </div>
      </div>
    </div>
  )
}
