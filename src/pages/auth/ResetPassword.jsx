import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react'
import { AuthShell } from '@/components/layout/AuthShell'
import { Button, Field, InfoNote, Input } from '@/components/ui'
import { cn } from '@/lib/utils'

function strength(pw) {
  let score = 0
  if (pw.length >= 6) score += 1
  if (pw.length >= 10) score += 1
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1
  if (/\d/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1
  return Math.min(score, 4)
}

const LABELS = ['Too short', 'Weak', 'Fair', 'Strong', 'Very strong']
const TONES = ['bg-rose-500', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 'bg-emerald-600']

export default function ResetPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || ''

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const score = useMemo(() => strength(password), [password])

  function submit(e) {
    e.preventDefault()
    if (password.length < 6) {
      setError('Choose a password of at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Your passwords do not match.')
      return
    }
    setError('')
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setDone(true)
    }, 520)
  }

  return (
    <AuthShell
      title="Set a new password"
      subtitle={email ? `Choose a new password for ${email}.` : 'Choose a new password for your account.'}
      side="client"
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-plum-700 hover:underline">
          <ArrowLeft className="size-3.5" /> Back to sign in
        </Link>
      }
    >
      {done ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-600">
              <CheckCircle2 className="size-5" strokeWidth={2.1} />
            </span>
            <div>
              <p className="text-[13.5px] font-bold text-emerald-900">Password updated</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-emerald-800">
                Your password has been reset successfully. You can now sign in with your new credentials.
              </p>
            </div>
          </div>
          <Button size="lg" fullWidth onClick={() => navigate('/login', { replace: true })} icon={KeyRound}>
            Continue to sign in
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="New password" required htmlFor="reset-password">
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
              <Input
                id="reset-password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter a strong new password"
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

          {password && (
            <div>
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={cn('h-1.5 flex-1 rounded-full', i < score ? TONES[score] : 'bg-cream-200')}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-[11.5px] font-medium text-ink-500">Strength: {LABELS[score]}</p>
            </div>
          )}

          <Field label="Confirm new password" required htmlFor="reset-confirm">
            <Input
              id="reset-confirm"
              type={show ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your new password"
              invalid={!!confirm && confirm !== password}
            />
          </Field>

          {error && <p className="text-[12px] font-medium text-rose-600">{error}</p>}

          <Button type="submit" size="lg" fullWidth loading={loading} icon={Lock}>
            Reset password
          </Button>

          <InfoNote icon={ShieldCheck} tone="blue">
            Use a mix of upper and lowercase letters, numbers and symbols. Never reuse a password from another site.
          </InfoNote>
        </form>
      )}
    </AuthShell>
  )
}
