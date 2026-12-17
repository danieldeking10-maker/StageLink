/**
 * Currency + status metadata used across dashboards.
 */

export const CURRENCY = 'GHS'

export const BOOKING_STATUS = {
  pending: { label: 'Pending', tone: 'amber' },
  accepted: { label: 'Accepted', tone: 'plum' },
  deposit_due: { label: 'Deposit Due', tone: 'amber' },
  confirmed: { label: 'Confirmed', tone: 'green' },
  completed: { label: 'Completed', tone: 'green' },
  cancelled: { label: 'Cancelled', tone: 'red' },
  declined: { label: 'Declined', tone: 'red' },
  rescheduled: { label: 'Rescheduled', tone: 'blue' },
}

export const PAYMENT_STATUS = {
  completed: { label: 'Completed', tone: 'green' },
  pending: { label: 'Pending', tone: 'amber' },
  failed: { label: 'Failed', tone: 'red' },
  refunded: { label: 'Refunded', tone: 'blue' },
  escrow: { label: 'In Escrow', tone: 'plum' },
}

export const USER_STATUS = {
  active: { label: 'Active', tone: 'green' },
  pending: { label: 'Pending Review', tone: 'amber' },
  suspended: { label: 'Suspended', tone: 'red' },
  deactivated: { label: 'Deactivated', tone: 'grey' },
}

export const MODERATION_STATUS = {
  approved: { label: 'Approved', tone: 'green' },
  pending: { label: 'Awaiting Review', tone: 'amber' },
  rejected: { label: 'Rejected', tone: 'red' },
}

export const GH_NETWORKS = [
  { id: 'mtn', label: 'MTN Mobile Money', short: 'MTN MoMo', color: '#FFCC00' },
  { id: 'telecel', label: 'Telecel Cash', short: 'Telecel', color: '#E4002B' },
  { id: 'at', label: 'AT Money', short: 'AT', color: '#0072CE' },
]

export const CARD_BRANDS = ['VISA', 'Mastercard', 'gh-link']

export const GH_REGIONS = [
  'Greater Accra',
  'Ashanti',
  'Western',
  'Central',
  'Eastern',
  'Northern',
  'Volta',
  'Upper East',
  'Upper West',
  'Bono',
  'Ahafo',
  'Oti',
  'Savannah',
  'North East',
  'Western North',
  'Bono East',
]

export const GH_CITIES = [
  'Accra',
  'Tema',
  'Kumasi',
  'Takoradi',
  'Cape Coast',
  'Tamale',
  'Koforidua',
  'Ho',
  'Sunyani',
  'Obuasi',
  'Madina',
  'East Legon',
]

export const SERVICE_TYPES = [
  'Singer / Vocalist',
  'Instrumentalist',
  'Musical Band',
  'DJ / MC',
  'Event Planner',
  'Dancer / Performer',
  'Comedian / Host',
  'Other Entertainment Professional',
]

export const EVENT_TYPES = [
  'Wedding Reception',
  'Corporate Gala',
  'Birthday Party',
  'Private Anniversary',
  'Church Service',
  'Festival / Concert',
  'Funeral / Memorial',
  'Brand Activation',
  'Conference / Seminar',
]

export const DEPOSIT_OPTIONS = [20, 30, 40, 50, 100]
