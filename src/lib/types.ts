export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6 // 0 = Sunday

export type TreatmentCategory = "checkups" | "cosmetic" | "restorative" | "urgent"

export interface Treatment {
  slug: string
  name: string
  short: string
  category: TreatmentCategory
  durationMin: number
  /** Price in pence. 0 = free. */
  pricePence: number
  priceFrom: boolean
  clinicianIds: string[]
  intro: string
  whatToExpect: string[]
  included: string[]
  notIncluded: string[]
  aftercare: string
  faqs: { q: string; a: string }[]
}

export interface Clinician {
  id: string
  name: string
  initials: string
  role: string
  focus: string
  /** Weekdays this clinician works. */
  days: Weekday[]
  tone: "teal" | "coral" | "mint" | "ink"
}

export interface DayHours {
  open: boolean
  start: string // "08:30"
  end: string // "18:00"
}

export interface BreakRule {
  id: string
  label: string
  start: string
  end: string
  days: Weekday[]
}

export interface AvailabilityRules {
  hours: Record<Weekday, DayHours>
  breaks: BreakRule[]
  /** Start-time granularity in minutes. */
  slotLengthMin: number
  /** Gap kept free after every appointment. */
  bufferMin: number
  /** Earliest bookable time from now, in minutes. */
  minNoticeMin: number
  /** How far ahead patients can book, in days. */
  windowDays: number
  clinicianDays: Record<string, Weekday[]>
}

export type BookingStatus = "confirmed" | "arrived" | "completed" | "no-show" | "cancelled"
export type BookingSource = "online" | "phone" | "walk-in"
export type ReminderChannel = "sms" | "whatsapp" | "email"

export interface Booking {
  id: string
  ref: string
  token: string
  treatmentSlug: string
  clinicianId: string
  date: string // YYYY-MM-DD, clinic local
  start: string // HH:mm, clinic local
  end: string // HH:mm
  firstName: string
  lastName: string
  email: string
  phone: string
  newPatient: boolean
  notes: string
  reminder: ReminderChannel
  status: BookingStatus
  source: BookingSource
  createdAt: string // ISO
  cancelledReason?: string
  rescheduledFrom?: string
  seeded?: boolean
}

export interface ReminderTemplates {
  sms: string
  whatsapp: string
  emailSubject: string
  emailBody: string
  send24h: boolean
  send2h: boolean
}

export interface Slot {
  start: string
  end: string
  clinicianId: string
  taken: boolean
}
