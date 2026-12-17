import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Button, Field, InfoNote, Input } from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { adminUser } from '@/data/mock'

const CODE_LENGTH = 6

export default function AdminLogin() {
  const { setAdminAuthed, pushToast } = useApp()
  const navigate = useNavigate()

  const [step, setStep] = useState('credentials') // 'credentials' | 'code'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(''))
  const [seconds, setSeconds] = useState(60)
  const inputs = useRef([])

  useEffect(() => {
    if (step !== 'code') return undefined
    inputs.current[0]?.focus()
    const t = window.setInterval(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearInterval(t)
  }, [step])

  function submitCredentials(e) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter your authorised administrative email and password.')
      return
    }
    if (!email.toLowerCase().endsWith('@stagelink.gh')) {
      setError('Access is restricted to authorised administrator email addresses.')
      return
    }
    setError('')
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setSeconds(60)
      setStep('code')
      pushToast({ title: 'Verification code sent', description: `A 6-digit code was emailed to ${email}.` })
    }, 520)
  }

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

  function submitCode(e) {
    e.preventDefault()
    if (digits.some((d) => !d)) {
      setError('Enter the complete 6-digit verification code.')
      return
    }
    setError('')
    setLoading(true)
    window.setTimeout(() => {
      setAdminAuthed(true)
      pushToast({ tone: 'green', title: 'Secure session started', description: 'Welcome to the StageLink administrator console.' })
      navigate('/admin', { replace: true })
    }, 520)
  }

  function fillDemo() {
    setEmail('admin@stagelink.gh')
    setPassword('administrator')
    setError('')
  }

  return (
    <div className="relative grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      {/* ---------------- Brand panel ---------------- */}
      <section className="relative hidden overflow-hidden brand-gradient px-10 py-12 lg:flex lg:flex-col">
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 opacity-30" viewBox="0 0 600 260" fill="none" aria-hidden="true">
          {[0, 34, 68, 102, 136].map((o, i) => (
            <path key={o} d={`M-20 ${220 - o} C 140 ${130 - o}, 300 ${260 - o}, 640 ${120 - o}`} stroke="#e8ce86" strokeOpacity={0.45 - i * 0.07} strokeWidth="1.2" />
          ))}
          {[...Array(34)].map((_, i) => (
            <circle key={i} cx={(i * 71) % 600} cy={30 + ((i * 91) % 200)} r={0.9 + (i % 3) * 0.6} fill="#e8ce86" fillOpacity={0.55 - (i % 4) * 0.11} />
          ))}
        </svg>

        <div className="relative">
          <Logo size="lg" />
        </div>

        <div className="relative mt-16 max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-white/5 px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-gold-200">
            <ShieldCheck className="size-3.5" /> Website administration
          </span>
          <h2 className="mt-5 font-display text-[34px] font-extrabold leading-[1.1] tracking-tight text-white">
            The <span className="gold-text">control room</span> behind the marketplace.
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-plum-100/80">
            Review provider applications, monitor bookings and payments, resolve disputes and publish platform-wide
            announcements — all from one secure console.
          </p>

          <div className="mt-9 grid grid-cols-3 gap-4">
            {[
              { icon: Users, label: 'Registered users', value: '12,480' },
              { icon: TrendingUp, label: 'Bookings', value: '2,564' },
              { icon: Sparkles, label: 'Pending approvals', value: '3' },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
                <s.icon className="size-4 text-gold-300" />
                <p className="mt-2 font-display text-[20px] font-extrabold text-white">{s.value}</p>
                <p className="text-[10.5px] text-plum-200/70">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative mt-auto flex items-center gap-2 text-[11.5px] text-plum-200/60">
          <Lock className="size-3.5" /> Administrator access is restricted and audit-logged.
        </p>
      </section>

      {/* ---------------- Form panel ---------------- */}
      <section className="flex flex-col justify-center canvas-texture px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-[440px] animate-rise">
          <div className="lg:hidden">
            <Logo variant="dark" size="md" />
          </div>

          {step === 'credentials' ? (
            <>
              <h1 className="mt-6 font-display text-[26px] font-extrabold tracking-tight lg:mt-0">
                Administrator sign in
              </h1>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-500">
                Use an authorised administrative email address. A verification code will be emailed to you for
                additional security.
              </p>

              <form onSubmit={submitCredentials} className="mt-7 space-y-5">
                <Field label="Administrative email" htmlFor="admin-email">
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                    <Input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@stagelink.gh"
                      className="pl-10"
                      invalid={!!error}
                    />
                  </div>
                </Field>

                <Field label="Password" htmlFor="admin-password">
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                    <Input
                      id="admin-password"
                      type={show ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="pl-10 pr-10"
                      invalid={!!error}
                    />
                    <button
                      type="button"
                      onClick={() => setShow((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 transition hover:text-ink-600"
                      aria-label={show ? 'Hide password' : 'Show password'}
                    >
                      {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </Field>

                {error && (
                  <p className="flex items-center gap-1.5 text-[12px] font-medium text-rose-600">
                    <AlertCircle className="size-3.5" /> {error}
                  </p>
                )}

                <Button type="submit" size="lg" fullWidth loading={loading} icon={ArrowRight}>
                  Continue securely
                </Button>

                <button
                  type="button"
                  onClick={fillDemo}
                  className="w-full rounded-xl border border-dashed border-plum-200 bg-plum-50/50 px-3 py-2.5 text-[12px] font-semibold text-plum-700 transition hover:border-gold-300"
                >
                  Use demo administrator credentials
                </button>

                <InfoNote icon={ShieldCheck} tone="plum">
                  Access is restricted to authorised administrators. Unauthorised attempts are blocked and logged.
                </InfoNote>
              </form>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2.5">
                <span className="grid size-10 place-items-center rounded-xl bg-plum-800 text-gold-200">
                  <Mail className="size-5" strokeWidth={2.1} />
                </span>
                <div>
                  <h1 className="font-display text-[22px] font-extrabold tracking-tight">Email verification</h1>
                  <p className="text-[12.5px] text-ink-500">
                    Code sent to <span className="font-semibold text-ink-800">{email}</span>
                  </p>
                </div>
              </div>

              <form onSubmit={submitCode} className="mt-7 space-y-5">
                <div>
                  <p className="mb-2 text-[12.5px] font-semibold text-ink-700">6-digit verification code</p>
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
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`Digit ${i + 1}`}
                        className="h-14 w-full rounded-xl border border-cream-300 bg-white text-center font-display text-[20px] font-extrabold text-ink-900 transition focus-ring focus:border-plum-400"
                      />
                    ))}
                  </div>
                  {error && <p className="mt-2 text-[12px] font-medium text-rose-600">{error}</p>}
                </div>

                <Button type="submit" size="lg" fullWidth loading={loading} icon={ShieldCheck}>
                  Enter console
                </Button>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('credentials')}
                    className="text-[12.5px] font-semibold text-ink-500 transition hover:text-plum-700"
                  >
                    Back
                  </button>
                  <span className="text-[11.5px] text-ink-400">
                    {seconds > 0 ? `Resend available in ${seconds}s` : 'You can resend the code now'}
                  </span>
                </div>

                <p className="text-center text-[11.5px] text-ink-400">
                  Signed in previously as {adminUser.email}? Codes expire after 10 minutes.
                </p>
              </form>
            </>
          )}

          <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-ink-400">
            <Link to="/" className="hover:text-plum-700">
              Back to StageLink
            </Link>
            <span>·</span>
            <Link to="/login" className="hover:text-plum-700">
              User sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
