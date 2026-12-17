import { ClipboardList, Disc3, Guitar, Headphones, Mic2, Music, Piano, Sparkles } from 'lucide-react'

export const CATEGORY_ICONS = { Mic2, Guitar, Disc3, ClipboardList, Sparkles, Piano }

export function CategoryIcon({ name, className, ...rest }) {
  const Icon = CATEGORY_ICONS[name] || Music
  return <Icon className={className} {...rest} />
}

export { Headphones }
