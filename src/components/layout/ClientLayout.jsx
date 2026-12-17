import { useNavigate } from 'react-router-dom'
import {
  CalendarCheck,
  Compass,
  Heart,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Star,
  Wallet,
} from 'lucide-react'
import { DashboardShell } from './DashboardShell'
import { useApp } from '@/context/AppContext'
import { wallet } from '@/data/mock'

const ROUTE_META = [
  { path: '/client/checkout', crumbs: ['My Bookings', 'Deposit Payment'], title: 'Secure Booking Payment & Checkout' },
  { path: '/client/bookings', crumbs: ['My Bookings'], title: 'My Bookings' },
  { path: '/client/explore', crumbs: ['Explore Talent'], title: 'Explore Entertainment Talent' },
  { path: '/client/saved', crumbs: ['Saved Performers'], title: 'Saved Performers' },
  { path: '/client/messages', crumbs: ['Messages'], title: 'Messages' },
  { path: '/client/payments', crumbs: ['Payments & Receipts'], title: 'Payments & Receipts' },
  { path: '/client/reviews', crumbs: ['Reviews & Feedback'], title: 'Reviews & Feedback' },
  { path: '/client/support', crumbs: ['Help & Dispute Support'], title: 'Help & Dispute Support' },
  { path: '/client/profile', crumbs: ['Profile & Settings'], title: 'Profile & Settings' },
  { path: '/client', crumbs: [], title: 'Dashboard Overview' },
]

export function ClientLayout() {
  const { client, myBookings, unreadMessages, toggleRole } = useApp()
  const navigate = useNavigate()

  const pending = myBookings.filter((b) => ['accepted', 'pending'].includes(b.status)).length

  const nav = [
    { label: 'Overview', to: '/client', icon: LayoutDashboard, end: true },
    { label: 'Explore Talent', to: '/client/explore', icon: Compass },
    { label: 'My Bookings', to: '/client/bookings', icon: CalendarCheck, badge: pending },
    { label: 'Saved Performers', to: '/client/saved', icon: Heart },
    { label: 'Messages', to: '/client/messages', icon: MessageSquare, badge: unreadMessages },
    { label: 'Payments & Receipts', to: '/client/payments', icon: Wallet },
    { label: 'Reviews & Feedback', to: '/client/reviews', icon: Star },
    { label: 'Help & Dispute Support', to: '/client/support', icon: HelpCircle },
    { label: 'Profile & Settings', to: '/client/profile', icon: Settings },
  ]

  return (
    <DashboardShell
      nav={nav}
      roleLabel="Client"
      roleValue="client"
      switchLabel="Switch to Provider"
      onSwitch={() => {
        toggleRole()
        navigate('/provider')
      }}
      user={{ name: client.name, subtitle: client.city, avatar: client.avatar }}
      baseLabel="Client Dashboard"
      homePath="/client"
      routeMeta={ROUTE_META}
      walletValue={wallet.balance}
    />
  )
}
