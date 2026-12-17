import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider, useApp } from '@/context/AppContext'
import { Toaster } from '@/components/layout/Toaster'
import { SiteLayout } from '@/components/layout/SiteLayout'
import { ClientLayout } from '@/components/layout/ClientLayout'
import { ProviderLayout } from '@/components/layout/ProviderLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'

/* Public */
import Home from '@/pages/public/Home'
import Explore from '@/pages/public/Explore'
import ProviderProfile from '@/pages/public/ProviderProfile'
import HowItWorks from '@/pages/public/HowItWorks'
import NotFound from '@/pages/public/NotFound'

/* Auth */
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import VerifyEmail from '@/pages/auth/VerifyEmail'
import ForgotPassword from '@/pages/auth/ForgotPassword'
import ResetPassword from '@/pages/auth/ResetPassword'
import AdminLogin from '@/pages/auth/AdminLogin'

/* Shared */
import Messages from '@/pages/shared/Messages'

/* Client */
import ClientOverview from '@/pages/client/Overview'
import ClientBookings from '@/pages/client/Bookings'
import BookingDetail from '@/pages/client/BookingDetail'
import Checkout from '@/pages/client/Checkout'
import Saved from '@/pages/client/Saved'
import ClientPayments from '@/pages/client/Payments'
import ClientReviews from '@/pages/client/Reviews'
import ClientSupport from '@/pages/client/Support'
import ClientProfile from '@/pages/client/Profile'

/* Provider */
import ProviderOverview from '@/pages/provider/Overview'
import ProviderRequests from '@/pages/provider/Requests'
import ProviderCalendar from '@/pages/provider/Calendar'
import ProviderServices from '@/pages/provider/Services'
import ProviderEarnings from '@/pages/provider/Earnings'
import ProviderReviews from '@/pages/provider/Reviews'
import ProviderSettings from '@/pages/provider/Settings'

/* Admin */
import AdminOverview from '@/pages/admin/Overview'
import AdminUsers from '@/pages/admin/Users'
import AdminApprovals from '@/pages/admin/Approvals'
import AdminCategories from '@/pages/admin/Categories'
import AdminBookings from '@/pages/admin/Bookings'
import AdminPayments from '@/pages/admin/Payments'
import AdminDisputes from '@/pages/admin/Disputes'
import AdminReports from '@/pages/admin/Reports'
import AdminAnnouncements from '@/pages/admin/Announcements'
import AdminAnalytics from '@/pages/admin/Analytics'

/** Gate for the client / provider dashboards. */
function RequireUser({ children }) {
  const { signedIn } = useApp()
  const location = useLocation()
  if (!signedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export default function App() {
  return (
    <AppProvider>
      <Routes>
        {/* ---------------- Public website ---------------- */}
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="explore" element={<Explore />} />
          <Route path="providers/:slug" element={<ProviderProfile />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="verify" element={<VerifyEmail />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* ---------------- Client dashboard ---------------- */}
        <Route
          path="client"
          element={
            <RequireUser>
              <ClientLayout />
            </RequireUser>
          }
        >
          <Route index element={<ClientOverview />} />
          <Route path="explore" element={<Explore variant="client" />} />
          <Route path="bookings" element={<ClientBookings />} />
          <Route path="bookings/:id" element={<BookingDetail />} />
          <Route path="checkout/:id" element={<Checkout />} />
          <Route path="saved" element={<Saved />} />
          <Route path="messages" element={<Messages role="client" />} />
          <Route path="payments" element={<ClientPayments />} />
          <Route path="reviews" element={<ClientReviews />} />
          <Route path="support" element={<ClientSupport />} />
          <Route path="profile" element={<ClientProfile />} />
        </Route>

        {/* ---------------- Service provider dashboard ---------------- */}
        <Route
          path="provider"
          element={
            <RequireUser>
              <ProviderLayout />
            </RequireUser>
          }
        >
          <Route index element={<ProviderOverview />} />
          <Route path="requests" element={<ProviderRequests />} />
          <Route path="calendar" element={<ProviderCalendar />} />
          <Route path="services" element={<ProviderServices />} />
          <Route path="messages" element={<Messages role="provider" />} />
          <Route path="earnings" element={<ProviderEarnings />} />
          <Route path="reviews" element={<ProviderReviews />} />
          <Route path="settings" element={<ProviderSettings />} />
        </Route>

        {/* ---------------- Administrator console ---------------- */}
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="approvals" element={<AdminApprovals />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="disputes" element={<AdminDisputes />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="analytics" element={<AdminAnalytics />} />
        </Route>
      </Routes>
      <Toaster />
    </AppProvider>
  )
}
