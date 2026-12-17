import { Link } from 'react-router-dom'
import { ArrowLeft, Compass, Home as HomeIcon, Search } from 'lucide-react'
import { Button, Card } from '@/components/ui'

const LINKS = [
  { to: '/', label: 'Homepage', icon: HomeIcon },
  { to: '/explore', label: 'Explore talent', icon: Search },
  { to: '/how-it-works', label: 'How it works', icon: Compass },
]

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="font-display text-[92px] font-extrabold leading-none tracking-[-0.05em]">
        <span className="gold-text">404</span>
      </span>
      <h1 className="mt-3 font-display text-[26px] font-extrabold tracking-tight">This act has left the stage</h1>
      <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-500">
        The page you are looking for could not be found. It may have been moved, or the link is out of date.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        <Button to="/" icon={ArrowLeft}>
          Back to homepage
        </Button>
        <Button variant="outline" to="/explore" icon={Search}>
          Browse professionals
        </Button>
      </div>

      <Card className="mt-10 w-full p-0">
        <div className="grid divide-y divide-cream-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="flex items-center gap-3 px-5 py-4 text-left transition hover:bg-cream-50">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700">
                <l.icon className="size-4" strokeWidth={2.1} />
              </span>
              <span className="text-[13px] font-semibold text-ink-800">{l.label}</span>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}
