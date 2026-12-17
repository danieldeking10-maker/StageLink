import { useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  CalendarDays,
  LayoutDashboard,
  Mail,
  Settings,
  Star,
  Upload,
  Wallet,
} from 'lucide-react'
import { DashboardShell } from './DashboardShell'
import { useApp } from '@/context/AppContext'

const ROUTE_META = [
  { path: '/provider/requests', crumbs: ['Booking Requests'], title: 'Incoming Booking Requests' },
  { path: '/provider/calendar', crumbs: ['Availability Calendar'], title: 'Booking Calendar & Availability' },
  { path: '/provider/services', crumbs: ['My Services & Media'], title: 'My Services, Photos & Videos' },
  { path: '/provider/messages', crumbs: ['Messages & Enquiries'], title: 'Messages & Enquiries' },
  { path: '/provider/earnings', crumbs: ['Earnings & Payouts'], title: 'Earnings & Payouts' },
  { path: '/provider/reviews', crumbs: ['Reviews & Verification'], title: 'Reviews & Verification' },
  { path: '/provider/settings', crumbs: ['Settings & Profile'], title: 'Settings & Profile' },
  { path: '/provider', crumbs: [], title: 'Service Provider Overview' },
]

export function ProviderLayout() {
  const { providerAccount, providerOwnerName, providerRoleLabel, pendingRequests, unreadMessages, toggleRole } =
    useApp()
  const navigate = useNavigate()

  const nav = [
    { label: 'Overview', to: '/provider', icon: LayoutDashboard, end: true },
    { label: 'Booking Requests', to: '/provider/requests', icon: CalendarDays, badge: pendingRequests.length },
    { label: 'Availability Calendar', to: '/provider/calendar', icon: CalendarDays },
    { label: 'My Services & Media', to: '/provider/services', icon: Upload },
    { label: 'Messages & Enquiries', to: '/provider/messages', icon: Mail, badge: unreadMessages },
    { label: 'Earnings & Payouts', to: '/provider/earnings', icon: Wallet },
    { label: 'Reviews & Verification', to: '/provider/reviews', icon: Star },
    { label: 'Settings & Profile', to: '/provider/settings', icon: Settings },
  ]

  return (
    <DashboardShell
      nav={nav}
      roleLabel="Service Provider"
      roleValue="provider"
      switchLabel="Switch to Client"
      onSwitch={() => {
        toggleRole()
        navigate('/client')
      }}
      user={{
        name: providerOwnerName,
        subtitle: providerRoleLabel,
        avatar: providerAccount?.avatar,
        verified: true,
        badge: BadgeCheck,
      }}
      baseLabel="Service Provider Dashboard"
      homePath="/provider"
      routeMeta={ROUTE_META}
    />
  )
}
