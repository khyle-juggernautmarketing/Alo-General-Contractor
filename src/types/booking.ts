export type LeadPayload = {
  service: string
  timeline: string
  name: string
  email: string
  phone: string
  address: string
  privacyAccepted: boolean
}

export type AppointmentPayload = {
  date: string
  time: string
  timezone: string
  startUtc: string
  endUtc: string
  displayLabel: string
}

export type StoredBooking = {
  id: string
  startUtc: string
  blockEndUtc: string
  email: string
  createdAt: string
}

export type StoredPendingLead = {
  id: string
  expiresAt: string
  webhookSent: boolean
  lead: LeadPayload
  createdAt: string
}

export type BookingStoreData = {
  bookings: StoredBooking[]
  pending: StoredPendingLead[]
}

export type LeadFormData = LeadPayload

export const initialLeadForm: LeadFormData = {
  service: '',
  timeline: '',
  name: '',
  email: '',
  phone: '',
  address: '',
  privacyAccepted: false,
}
