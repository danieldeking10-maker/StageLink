import { cn } from '@/lib/utils'

/**
 * StageLink wordmark. `variant="light"` is for dark (plum) surfaces,
 * `variant="dark"` for the cream/white header surfaces.
 */
export function Logo({ variant = 'light', size = 'md', showTagline = true, className }) {
  const sizes = {
    sm: { mark: 'size-8', title: 'text-[15px]', tagline: 'text-[6.5px]' },
    md: { mark: 'size-10', title: 'text-[19px]', tagline: 'text-[7px]' },
    lg: { mark: 'size-14', title: 'text-[27px]', tagline: 'text-[9px]' },
  }[size]

  const light = variant === 'light'

  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'relative grid shrink-0 place-items-center overflow-hidden rounded-xl',
          sizes.mark,
          light ? 'bg-white/8 ring-1 ring-gold-400/30' : 'bg-plum-800',
        )}
      >
        <svg viewBox="0 0 40 40" className="size-full p-1.5">
          <defs>
            <linearGradient id="sl-gold" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#c9a34e" />
              <stop offset="100%" stopColor="#e8ce86" />
            </linearGradient>
          </defs>
          <path
            d="M13 30V13l17-3.5V26"
            stroke="url(#sl-gold)"
            strokeWidth="3.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="30.5" r="4.2" fill="url(#sl-gold)" />
          <circle cx="26.5" cy="27" r="4.2" fill="url(#sl-gold)" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn('font-display font-extrabold tracking-[-0.03em]', sizes.title)}>
          <span className="gold-text">STAGE</span>
          <span className={light ? 'text-white' : 'text-plum-800'}>LINK</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 font-semibold uppercase tracking-[0.28em]',
              sizes.tagline,
              light ? 'text-gold-200/70' : 'text-ink-500',
            )}
          >
            Music &amp; Entertainment Booking
          </span>
        )}
      </span>
    </span>
  )
}
