import type { Booking, Slot } from "@/lib/types"
import type { StoreState } from "@/lib/store"
import { slotsForDay } from "@/lib/availability"
import { treatmentBySlug } from "@/lib/data/treatments"
import { addDays } from "@/lib/time"

export interface Draft {
  treatmentSlug?: string
  /** "any" = first available clinician */
  clinicianChoice?: string
  date?: string
  slot?: Slot
}

export const STEPS = ["Treatment", "Clinician", "Date & time", "Your details"] as const

export function eligibleClinicians(treatmentSlug: string, choice?: string) {
  const t = treatmentBySlug(treatmentSlug)
  if (!t) return []
  return !choice || choice === "any" ? t.clinicianIds : t.clinicianIds.filter((id) => id === choice)
}

export function daySlots(
  s: StoreState,
  now: { date: string; minutes: number },
  treatmentSlug: string,
  choice: string | undefined,
  date: string,
  ignoreBookingId?: string,
): Slot[] {
  const t = treatmentBySlug(treatmentSlug)
  if (!t) return []
  return slotsForDay({
    date,
    durationMin: t.durationMin,
    clinicianIds: eligibleClinicians(treatmentSlug, choice),
    rules: s.rules,
    bookings: s.bookings,
    now,
    ignoreBookingId,
  })
}

/** First free slot within the booking window. */
export function firstFree(
  s: StoreState,
  now: { date: string; minutes: number },
  treatmentSlug: string,
  choice?: string,
): { date: string; slot: Slot } | null {
  for (let i = 0; i < s.rules.windowDays; i++) {
    const date = addDays(now.date, i)
    const slot = daySlots(s, now, treatmentSlug, choice, date).find((x) => !x.taken)
    if (slot) return { date, slot }
  }
  return null
}

export type BookedHandler = (b: Booking) => void
