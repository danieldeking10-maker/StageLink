import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Mail, Phone, RefreshCw, ShieldCheck } from 'lucide-react'
import { AuthShell } from '@/components/layout/AuthShell'
import { Button, InfoNote } from '@/components/ui'
import { useApp } from '@/context/AppContext'

const CODE_LENGTH = 6

export default function VerifyEmail() {
  const { pushToast } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || 'nana.kofi@example.com'
  const phone = location.state?.phone || '+233 54 123 4567'
  const role = location.state?.role || 'client'
  const alsoProvider = location.state?.alsoProvider

  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(''))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [seconds, setSeconds] = useState(45)
  const inputs = useRef([])

  useEffect(() => {
    inputs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (seconds <= 0) return undefined
    const t = window.setInterval(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearInterval(t)
  }, [seconds])

  function setDigit(index, value) {
    const char = value.replace(/\D/g, '').slice(-1)
    setDigits((prev) => {
      const next = [...prev]
      next[index] = char
      return next
    })
    if (char && index < CODE_LENGTH - 1) inputs.current[index + 1]?.focus()
  }

  function onKeyDown(index, e) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) inputs.current[index - 1]?.focus()
  }

  function onPaste(e) {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH)
    if (!text) return
    e.preventDefault()
    const next = Array(CODE_LENGTH).fill('')
    text.split('').forEach((c, i) => {
      next[i] = c
    })
    setDigits(next)
    inputs.current[Math.min(text.length, CODE_LENGTH - 1)]?.focus()
  }

  function submit(e) {
    e.preventDefault()
    if (digits.some((d) => !d)) {
      setError('Enter the complete 6-digit verification code.')
      return
    }
    setError('')
    setLoading(true)
    window.setTimeout(() => {
      pushToast({
        tone: 'green',
        title: 'Account verified',
        description: 'Your email address and phone number are now confirmed.',
      })
      navigate(role === 'provider' ? '/provider' : '/client', { replace: true })
    }, 500)
  }

  function resend() {
    setSeconds(45)
    pushToast({ title: 'Code resent', description: `We sent a fresh code to ${email}.` })
  }

  const code = digits.join('')

  return (
    <AuthShell
      title="Verify your contact details"
      subtitle="Enter the 6-digit code we sent to confirm your email address and phone number."
      side="client"
      footer={
        <span>
          Wrong details?{' '}
          <Link to="/register" className="font-semibold text-plum-700 hover:underline">
            Start again
          </Link>
        </span>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="flex items-start gap-3 rounded-2xl border border-cream-300 bg-white p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700">
            <Mail className="size-5" strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-ink-400">Code sent to</p>
            <p className="truncate text-[13.5px] font-bold text-ink-900">{email}</p>
            <p className="mt-1 flex items-center gap-1.5 text-[12px] text-ink-500">
              <Phone className="size-3.5" /> {phone} (SMS)
            </p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-[12.5px] font-semibold text-ink-700">Verification code</p>
          <div className="flex gap-2">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputs.current[i] = el
                }}
                value={d}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => onKeyDown(i, e)}
                onPaste={onPaste}
                inputMode="numeric"
                maxLength={1}
                aria-label={`Digit ${i + 1}`}
                className="h-14 w-full rounded-xl border border-cream-300 bg-white text-center font-display text-[20px] font-extrabold text-ink-900 transition focus-ring focus:border-plum-400"
              />
            ))}
          </div>
          {error && <p className="mt-2 text-[12px] font-medium text-rose-600">{error}</p>}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={resend}
            disabled={seconds > 0}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-plum-700 transition hover:underline disabled:cursor-not-allowed disabled:text-ink-400 disabled:no-underline"
          >
            <RefreshCw className="size-3.5" />
            {seconds > 0 ? `Resend code in ${seconds}s` : 'Resend code'}
          </button>
          <span className="text-[11.5px] text-ink-400">Code expires in 10 minutes</span>
        </div>

        <Button type="submit" size="lg" fullWidth loading={loading} icon={BadgeCheck} disabled={code.length < CODE_LENGTH}>
          Verify &amp; continue
        </Button>

        <InfoNote icon={ShieldCheck} tone="blue">
          For your security we never share your email or phone number with other users. {alsoProvider ? 'Your provider profile will be submitted for administrative review after verification.' : ''}
        </InfoNote>

        <Link
          to={role === 'provider' ? '/provider' : '/client'}
          className="flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-ink-500 transition hover:text-plum-700"
        >
          Skip for now and explore the prototype <ArrowRight className="size-3.5" />
        </Link>
      </form>
    </AuthShell>
  )
}
