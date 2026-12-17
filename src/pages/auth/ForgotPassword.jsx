import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail, MailCheck, Send } from 'lucide-react'
import { AuthShell } from '@/components/layout/AuthShell'
import { Button, Field, InfoNote, Input } from '@/components/ui'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  function submit(e) {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setSent(true)
    }, 500)
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter the email address linked to your account and we will send you a secure reset link."
      side="client"
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-plum-700 hover:underline">
          <ArrowLeft className="size-3.5" /> Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-600">
              <MailCheck className="size-5" strokeWidth={2.1} />
            </span>
            <div>
              <p className="text-[13.5px] font-bold text-emerald-900">Check your inbox</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-emerald-800">
                We sent a password reset link to <span className="font-semibold">{email}</span>. The link expires in 30
                minutes.
              </p>
            </div>
          </div>

          <Button size="lg" fullWidth to="/reset-password" state={{ email }}>
            Open reset page
          </Button>

          <button
            type="button"
            onClick={() => setSent(false)}
            className="w-full text-[12.5px] font-semibold text-ink-500 transition hover:text-plum-700"
          >
            Didn&apos;t receive it? Try another email
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="Email address" htmlFor="forgot-email">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
              <Input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="pl-10"
              />
            </div>
          </Field>

          <Button type="submit" size="lg" fullWidth loading={loading} icon={Send} disabled={!email.trim()}>
            Send reset link
          </Button>

          <InfoNote icon={Mail} tone="blue">
            You can also recover your account with the phone number you registered — a one-time code will be sent by
            SMS.
          </InfoNote>
        </form>
      )}
    </AuthShell>
  )
}
