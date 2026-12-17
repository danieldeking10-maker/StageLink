import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, Users } from 'lucide-react'
import { AuthDivider, AuthShell } from '@/components/layout/AuthShell'
import { Button, Checkbox, Field, Input } from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'

const ROLES = [
  { value: 'client', label: 'Client', desc: 'Book entertainment professionals', icon: Users },
  { value: 'provider', label: 'Service Provider', desc: 'Advertise & receive bookings', icon: Sparkles },
]

export default function Login() {
  const { signIn, pushToast } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  const [role, setRole] = useState(location.state?.role || 'client')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function submit(e) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter your email address and password to continue.')
      return
    }
    setError('')
    setLoading(true)
    window.setTimeout(() => {
      signIn(role)
      pushToast({
        title: 'Welcome back',
        description: `You are now signed in to your ${role === 'provider' ? 'service provider' : 'client'} dashboard.`,
      })
      navigate(location.state?.from || (role === 'provider' ? '/provider' : '/client'), { replace: true })
    }, 480)
  }

  function useDemoAccount() {
    setEmail(role === 'provider' ? 'hello@highlifekings.com' : 'nana.kofi@example.com')
    setPassword('stagelink')
    setError('')
  }

  return (
    <AuthShell
      title="Welcome back to StageLink"
      subtitle="Sign in to manage bookings, chats and payments — or switch to your provider dashboard."
      side="client"
      footer={
        <span>
          New to StageLink?{' '}
          <Link to="/register" className="font-semibold text-plum-700 hover:underline">
            Create a free account
          </Link>
        </span>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <p className="mb-2 text-[12.5px] font-semibold text-ink-700">Sign in as</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {ROLES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-3.5 text-left transition focus-ring',
                  role === r.value
                    ? 'border-gold-500 bg-gold-50 shadow-[0_0_0_1px_var(--color-gold-500)]'
                    : 'border-cream-300 bg-white hover:border-plum-200',
                )}
              >
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-lg',
                    role === r.value ? 'bg-plum-800 text-gold-200' : 'bg-cream-100 text-plum-700',
                  )}
                >
                  <r.icon className="size-4" strokeWidth={2.2} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold">{r.label}</span>
                  <span className="mt-0.5 block text-[11.5px] text-ink-500">{r.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <Field label="Email address" htmlFor="login-email">
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="pl-10"
              invalid={!!error}
            />
          </div>
        </Field>

        <Field label="Password" htmlFor="login-password">
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
            <Input
              id="login-password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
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

        <div className="flex items-center justify-between gap-3">
          <Checkbox id="remember" checked={remember} onChange={setRemember} label="Keep me signed in" />
          <Link to="/forgot-password" className="text-[12.5px] font-semibold text-plum-700 hover:underline">
            Forgot password?
          </Link>
        </div>

        {error && <p className="text-[12px] font-medium text-rose-600">{error}</p>}

        <Button type="submit" size="lg" fullWidth loading={loading} icon={ArrowRight}>
          Sign in
        </Button>

        <button
          type="button"
          onClick={useDemoAccount}
          className="w-full rounded-xl border border-dashed border-plum-200 bg-plum-50/50 px-3 py-2.5 text-[12px] font-semibold text-plum-700 transition hover:border-gold-300"
        >
          Use a demo account (prototype)
        </button>

        <AuthDivider />

        <p className="text-center text-[12px] leading-relaxed text-ink-500">
          A single account works for both roles. You can switch between your client and service provider dashboards at
          any time.
        </p>
      </form>
    </AuthShell>
  )
}
