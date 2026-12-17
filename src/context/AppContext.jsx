import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  activeClient,
  bookings as seedBookings,
  notifications as seedNotifications,
  providers,
  threads as seedThreads,
  transactions as seedTransactions,
} from '@/data/mock'

const AppContext = createContext(null)

export const PROVIDER_ACCOUNT = {
  ownerName: 'Kofi Mensah',
  providerId: 'p2',
  roleLabel: 'Verified Band Leader',
}

let toastId = 0

export function AppProvider({ children }) {
  /* ---- session -------------------------------------------------------- */
  const [signedIn, setSignedIn] = useState(false)
  const [role, setRole] = useState('client') // 'client' | 'provider'
  const [adminAuthed, setAdminAuthed] = useState(false)

  /* ---- data ----------------------------------------------------------- */
  const [bookingList, setBookingList] = useState(seedBookings)
  const [txnList, setTxnList] = useState(seedTransactions)
  const [threadList, setThreadList] = useState(seedThreads)
  const [notifList, setNotifList] = useState(seedNotifications)
  const [savedIds, setSavedIds] = useState(['p3', 'p6'])
  const [toasts, setToasts] = useState([])

  const providerAccount = useMemo(
    () => providers.find((p) => p.id === PROVIDER_ACCOUNT.providerId),
    [],
  )

  /* ---- toasts --------------------------------------------------------- */
  const pushToast = useCallback((toast) => {
    const id = ++toastId
    setToasts((prev) => [...prev, { id, tone: 'plum', ...toast }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  /* ---- auth ----------------------------------------------------------- */
  const signIn = useCallback(
    (nextRole = 'client') => {
      setRole(nextRole)
      setSignedIn(true)
    },
    [],
  )

  const signOut = useCallback(() => {
    setSignedIn(false)
    setAdminAuthed(false)
  }, [])

  const toggleRole = useCallback(() => {
    setRole((r) => (r === 'client' ? 'provider' : 'client'))
  }, [])

  /* ---- bookings ------------------------------------------------------- */
  const addBooking = useCallback(
    (draft) => {
      const depositPct = draft.depositPct ?? 40
      const booking = {
        id: `b${Date.now()}`,
        code: `#SL-2026-${8900 + (bookingList.length % 90)}`,
        clientId: activeClient.id,
        createdFrom: 'Client',
        createdAt: new Date().toISOString().slice(0, 10),
        amountPaid: 0,
        platformFee: 50,
        status: 'pending',
        statusLabel: 'Awaiting provider response',
        timeline: [
          { label: 'Booking request sent', at: 'Today', done: true },
          { label: 'Provider response', at: 'Pending', done: false },
        ],
        ...draft,
        depositPct,
        depositAmount: Math.round((draft.fee * depositPct) / 100),
      }
      setBookingList((prev) => [booking, ...prev])
      pushToast({
        title: 'Booking request sent',
        description: `${booking.providerName} has been notified. You will receive a response shortly.`,
      })
      return booking
    },
    [bookingList.length, pushToast],
  )

  const updateBooking = useCallback((id, patch) => {
    setBookingList((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }, [])

  const acceptBooking = useCallback(
    (id) => {
      const booking = bookingList.find((b) => b.id === id)
      updateBooking(id, {
        status: 'accepted',
        statusLabel: 'Booking Accepted · Deposit Due',
        timeline: [
          ...(booking?.timeline || []),
          { label: 'Accepted by provider', at: 'Today', done: true },
        ],
      })
      pushToast({ title: 'Booking accepted', description: `You accepted ${booking?.code}. The client has been notified to pay the deposit.` })
    },
    [bookingList, updateBooking, pushToast],
  )

  const declineBooking = useCallback(
    (id, reason = '') => {
      const booking = bookingList.find((b) => b.id === id)
      updateBooking(id, {
        status: 'declined',
        statusLabel: 'Declined by provider',
        declineReason: reason,
        timeline: [
          ...(booking?.timeline || []),
          { label: 'Declined by provider', at: 'Today', done: true },
        ],
      })
      pushToast({ tone: 'red', title: 'Booking declined', description: `${booking?.code} was declined. The client has been notified.` })
    },
    [bookingList, updateBooking, pushToast],
  )

  const cancelBooking = useCallback(
    (id, reason = '') => {
      const booking = bookingList.find((b) => b.id === id)
      updateBooking(id, {
        status: 'cancelled',
        statusLabel: 'Cancelled',
        cancelReason: reason,
        timeline: [...(booking?.timeline || []), { label: 'Cancelled', at: 'Today', done: true }],
      })
      pushToast({ tone: 'red', title: 'Booking cancelled', description: `${booking?.code} has been cancelled. Refund terms apply.` })
    },
    [bookingList, updateBooking, pushToast],
  )

  const payDeposit = useCallback(
    (id, { method = 'MTN Mobile Money', methodId = 'mtn', amount, type = 'Deposit' } = {}) => {
      const booking = bookingList.find((b) => b.id === id)
      if (!booking) return
      const due = amount ?? booking.depositAmount + booking.platformFee
      setBookingList((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                amountPaid: b.amountPaid + due,
                status: 'confirmed',
                statusLabel: 'Confirmed · Deposit Paid',
                timeline: [
                  ...b.timeline.map((t, i) =>
                    i === 2 ? { ...t, at: 'Paid today', done: true } : t,
                  ),
                ],
              }
            : b,
        ),
      )
      setTxnList((prev) => [
        {
          id: `tx${prev.length + 1}-${Date.now()}`,
          ref: `SL-TXN-${90300 + prev.length}`,
          date: new Date().toISOString().slice(0, 10),
          bookingCode: booking.code,
          payer: activeClient.name,
          payee: booking.providerName,
          amount: due,
          method,
          methodId,
          type,
          status: 'completed',
          receipt: `RCP-${90300 + prev.length}`,
        },
        ...prev,
      ])
      pushToast({
        tone: 'green',
        title: 'Payment successful',
        description: `${booking.code} secured in escrow. A receipt has been emailed to you.`,
      })
    },
    [bookingList, pushToast],
  )

  const toggleSaved = useCallback(
    (providerId) => {
      setSavedIds((prev) => {
        const next = prev.includes(providerId)
          ? prev.filter((p) => p !== providerId)
          : [...prev, providerId]
        pushToast({
          title: prev.includes(providerId) ? 'Removed from saved performers' : 'Saved to your list',
          description: 'Manage your saved performers from the client dashboard.',
        })
        return next
      })
    },
    [pushToast],
  )

  /* ---- messaging ------------------------------------------------------ */
  const sendMessage = useCallback((threadId, text) => {
    setThreadList((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastAt: new Date().toISOString(),
              messages: [
                ...t.messages,
                { id: `m${t.messages.length + 1}`, fromMe: true, text, at: new Date().toISOString() },
              ],
            }
          : t,
      ),
    )
  }, [])

  const markThreadRead = useCallback((threadId) => {
    setThreadList((prev) => prev.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t)))
  }, [])

  const unreadMessages = useMemo(
    () => threadList.reduce((sum, t) => sum + (t.unread || 0), 0),
    [threadList],
  )

  /* ---- notifications -------------------------------------------------- */
  const markAllNotificationsRead = useCallback(() => {
    setNotifList((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const unreadNotifications = useMemo(
    () => notifList.filter((n) => !n.read).length,
    [notifList],
  )

  /* ---- derived -------------------------------------------------------- */
  const myBookings = useMemo(
    () => bookingList.filter((b) => b.clientId === activeClient.id && b.createdFrom === 'Client'),
    [bookingList],
  )

  const providerBookings = useMemo(
    () => bookingList.filter((b) => b.providerId === PROVIDER_ACCOUNT.providerId),
    [bookingList],
  )

  const pendingRequests = useMemo(
    () => providerBookings.filter((b) => b.status === 'pending'),
    [providerBookings],
  )

  const value = {
    // session
    signedIn,
    signIn,
    signOut,
    role,
    setRole,
    toggleRole,
    adminAuthed,
    setAdminAuthed,
    // identity
    client: activeClient,
    providerAccount,
    providerOwnerName: PROVIDER_ACCOUNT.ownerName,
    providerRoleLabel: PROVIDER_ACCOUNT.roleLabel,
    // data
    bookingList,
    myBookings,
    providerBookings,
    pendingRequests,
    txnList,
    threadList,
    notifList,
    savedIds,
    unreadMessages,
    unreadNotifications,
    // actions
    addBooking,
    acceptBooking,
    declineBooking,
    cancelBooking,
    payDeposit,
    toggleSaved,
    sendMessage,
    markThreadRead,
    markAllNotificationsRead,
    updateBooking,
    // toasts
    toasts,
    pushToast,
    dismissToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
