import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, Phone, Sparkles, User, Users } from 'lucide-react'
import { AuthShell } from '@/components/layout/AuthShell'
import { Button, Checkbox, Field, Input, Select } from '@/components/ui'
import { useApp } from '@/context/AppContext'
import { GH_CITIES } from '@/lib/constants'
import { cn } from '@/lib/utils'

const ROLES = [
  { value: 'client', label: 'Client', desc: 'Book entertainment for my events' },
  { value: 'provider', label: 'Service Provider', desc: 'Advertise my services & receive bookings' },
]

export default function Register() {
  const { signIn, pushToast } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  const [role, setRole] = useState(location.state?.role || 'client')
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: 'Accra', password: '', confirm: '' })
  const [alsoProvider, setAlsoProvider] = useState(false)
  const [agree, setAgree] = useState(false)
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function submit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Full name, email address and phone number are all required.')
      return
    }
    if (form.password.length < 6) {
      setError('Choose a password of at least 6 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('Your passwords do not match.')
      return
    }
    if (!agree) {
      setError('Please accept the terms and privacy policy to continue.')
      return
    }
    setError('')
    setLoading(true)
    window.setTimeout(() => {
      signIn(role)
      pushToast({
        title: 'Account created',
        description: `We sent a verification code to ${form.email}.`,
      })
      navigate('/verify', { state: { email: form.email, phone: form.phone, role, alsoProvider } })
    }, 520)
  }

  return (
    <AuthShell
      title="Create your StageLink account"
      subtitle="Register with your full name, email address and phone number. One account, two dashboards."
      side="client"
      footer={
        <span>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-plum-700 hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <p className="mb-2 text-[12.5px] font-semibold text-ink-700">I am registering as</p>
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
                  {r.value === 'provider' ? <Sparkles className="size-4" /> : <Users className="size-4" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold">{r.label}</span>
                  <span className="mt-0.5 block text-[11.5px] text-ink-500">{r.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <Field label="Full name or business name" required htmlFor="reg-name">
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
            <Input
              id="reg-name"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="e.g. Ama Boateng or The Highlife Kings"
              className="pl-10"
            />
          </div>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email address" required htmlFor="reg-email">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
              <Input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="you@example.com"
                className="pl-10"
              />
            </div>
          </Field>
          <Field label="Phone number" required htmlFor="reg-phone">
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
              <Input
                id="reg-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
                placeholder="+233 54 123 4567"
                className="pl-10"
              />
            </div>
          </Field>
        </div>

        <Field label="City / town" htmlFor="reg-city" hint="Used to match you with professionals and clients near you.">
          <Select id="reg-city" value={form.city} onChange={(e) => set('city', e.target.value)}>
            {GH_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" required htmlFor="reg-password">
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
              <Input
                id="reg-password"
                type={show ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                placeholder="At least 6 characters"
                className="pl-10 pr-10"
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
          <Field label="Confirm password" required htmlFor="reg-confirm">
            <Input
              id="reg-confirm"
              type={show ? 'text' : 'password'}
              value={form.confirm}
              onChange={(e) => set('confirm', e.target.value)}
              placeholder="Re-enter password"
            />
          </Field>
        </div>

        <div className="space-y-3 rounded-xl border border-cream-300 bg-cream-50 p-3.5">
          <Checkbox
            id="also-provider"
            checked={alsoProvider}
            onChange={setAlsoProvider}
            label="I also want to offer services as a provider"
            description="Enable the two-way marketplace and unlock a provider dashboard on the same account."
          />
          <Checkbox
            id="agree"
            checked={agree}
            onChange={setAgree}
            label="I agree to the Terms of Service and Privacy Policy"
            description="Your information is encrypted and never shared without consent."
          />
        </div>

        {error && <p className="text-[12px] font-medium text-rose-600">{error}</p>}

        <Button type="submit" size="lg" fullWidth loading={loading} icon={ArrowRight}>
          Create account &amp; verify
        </Button>

        {role === 'provider' && (
          <p className="flex items-start gap-2 rounded-xl border border-gold-200 bg-gold-50 px-3.5 py-3 text-[11.5px] leading-relaxed text-gold-900">
            <Check className="mt-0.5 size-3.5 shrink-0" />
            After verification you will complete your provider profile. All submitted information is reviewed and
            approved by an administrator before your profile becomes publicly available.
          </p>
        )}
      </form>
    </AuthShell>
  )
}
