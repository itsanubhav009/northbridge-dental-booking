import type { AvailabilityRules, Booking, BookingStatus, ReminderChannel } from "@/lib/types"
import { treatments } from "@/lib/data/treatments"
import { clinicians } from "@/lib/data/clinicians"
import { slotsForClinician, worksOn } from "@/lib/availability"
import { addDays, toMin } from "@/lib/time"

/** Small deterministic PRNG so seed data is stable for a given day. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7)

const FIRST = [
  "Olivia", "Jack", "Amelia", "Harry", "Isla", "George", "Ava", "Noah", "Mia", "Leo", "Freya", "Oscar",
  "Sophie", "Arthur", "Grace", "Alfie", "Zara", "Ibrahim", "Hannah", "Rohan", "Chloe", "Daniel", "Aisha", "Callum",
  "Ellie", "Mohammed", "Lucy", "Theo", "Niamh", "Kai",
]
const LAST = [
  "Thompson", "Patel", "Walker", "Hughes", "Khan", "Wright", "Robinson", "Clarke", "Ahmed", "Turner", "Hill",
  "Moore", "Green", "Begum", "Wood", "Shaw", "Fletcher", "Ali", "Barker", "Holmes", "Lees", "Dixon", "Akhtar", "Lowe",
]
const NOTES = [
  "",
  "",
  "",
  "Nervous patient, prefers a longer explanation.",
  "Sensitive lower left molar.",
  "Can only do mornings.",
  "Bringing previous X-rays.",
  "",
]

export const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
export function makeRef(rand: () => number) {
  let s = "NB-"
  for (let i = 0; i < 5; i++) s += ALPHABET[Math.floor(rand() * ALPHABET.length)]
  return s
}
export function makeToken(rand: () => number) {
  let s = ""
  for (let i = 0; i < 20; i++) s += Math.floor(rand() * 16).toString(16)
  return s
}

export function fictionalPerson(rand: () => number) {
  const firstName = FIRST[Math.floor(rand() * FIRST.length)]
  const lastName = LAST[Math.floor(rand() * LAST.length)]
  return {
    firstName,
    lastName,
    email: `${firstName}.${lastName}`.toLowerCase() + "@example.com",
    phone: `07700 900${String(Math.floor(rand() * 1000)).padStart(3, "0")}`,
  }
}

/**
 * Seed bookings from 10 days ago to 21 days ahead. Each working day is filled to
 * roughly 40-65% so the slot picker shows a believable mix of free and taken times.
 */
export function seedBookings(rules: AvailabilityRules, today: string): Booking[] {
  const rand = mulberry32(hash(today))
  const out: Booking[] = []
  const farPast = { date: "1970-01-01", minutes: 0 }
  for (let offset = -10; offset <= 21; offset++) {
    const date = addDays(today, offset)
    for (const c of clinicians) {
      if (!worksOn(rules, c.id, date)) continue
      const own = treatments.filter((t) => t.clinicianIds.includes(c.id))
      const fill = offset < 0 ? 0.66 : offset < 3 ? 0.42 : offset < 10 ? 0.34 : 0.2
      let guard = 0
      const dayBookings = () => out.filter((b) => b.date === date && b.clinicianId === c.id)
      const minutesOpen = (() => {
        const h = rules.hours[new Date(date + "T12:00:00Z").getUTCDay() as 0]
        return toMin(h.end) - toMin(h.start)
      })()
      while (guard++ < 40) {
        const used = dayBookings().reduce((m, b) => m + toMin(b.end) - toMin(b.start), 0)
        if (used / minutesOpen > fill) break
        const t = own[Math.floor(rand() * own.length)]
        const free = slotsForClinician({
          date,
          durationMin: t.durationMin,
          clinicianId: c.id,
          rules,
          bookings: out,
          now: farPast,
        }).filter((s) => !s.taken)
        if (free.length === 0) break
        const slot = free[Math.floor(rand() * free.length)]
        const person = fictionalPerson(rand)
        let status: BookingStatus = "confirmed"
        if (offset < 0) status = rand() < 0.08 ? "no-show" : rand() < 0.06 ? "cancelled" : "completed"
        else if (rand() < 0.04) status = "cancelled"
        const reminders: ReminderChannel[] = ["sms", "whatsapp", "whatsapp", "email"]
        out.push({
          id: `seed-${date}-${c.id}-${slot.start}`,
          ref: makeRef(rand),
          token: makeToken(rand),
          treatmentSlug: t.slug,
          clinicianId: c.id,
          date,
          start: slot.start,
          end: slot.end,
          ...person,
          newPatient: t.slug === "new-patient-exam" || rand() < 0.15,
          notes: NOTES[Math.floor(rand() * NOTES.length)],
          reminder: reminders[Math.floor(rand() * reminders.length)],
          status,
          source: rand() < 0.68 ? "online" : rand() < 0.8 ? "phone" : "walk-in",
          createdAt: new Date(Date.parse(date + "T09:00:00Z") - Math.floor(rand() * 20 + 1) * 86_400_000).toISOString(),
          seeded: true,
        })
      }
    }
  }
  return out.sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
}
