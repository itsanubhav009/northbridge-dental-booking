import type { AvailabilityRules, Booking, Slot, Weekday } from "@/lib/types"
import { toHHMM, toMin, weekdayOf } from "@/lib/time"

export const defaultRules: AvailabilityRules = {
  hours: {
    0: { open: false, start: "09:00", end: "13:00" },
    1: { open: true, start: "08:30", end: "18:00" },
    2: { open: true, start: "08:30", end: "18:00" },
    3: { open: true, start: "08:30", end: "18:00" },
    4: { open: true, start: "08:30", end: "18:00" },
    5: { open: true, start: "08:30", end: "16:30" },
    6: { open: true, start: "09:00", end: "13:00" },
  },
  breaks: [{ id: "lunch", label: "Lunch", start: "13:00", end: "13:45", days: [1, 2, 3, 4, 5] }],
  slotLengthMin: 15,
  bufferMin: 10,
  minNoticeMin: 120,
  windowDays: 28,
  clinicianDays: { ao: [1, 2, 3, 4, 5], th: [1, 2, 4, 6], pn: [1, 2, 4, 5, 6], ed: [2, 3, 4, 5] },
}

export const WEEKDAYS: { day: Weekday; short: string; long: string }[] = [
  { day: 1, short: "Mon", long: "Monday" },
  { day: 2, short: "Tue", long: "Tuesday" },
  { day: 3, short: "Wed", long: "Wednesday" },
  { day: 4, short: "Thu", long: "Thursday" },
  { day: 5, short: "Fri", long: "Friday" },
  { day: 6, short: "Sat", long: "Saturday" },
  { day: 0, short: "Sun", long: "Sunday" },
]

const overlaps = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 && b0 < a1

export interface SlotQuery {
  date: string
  durationMin: number
  clinicianId: string
  rules: AvailabilityRules
  bookings: Booking[]
  /** Clinic-local "now"; slots earlier than now + min notice are dropped. */
  now: { date: string; minutes: number }
  /** Ignore this booking when checking clashes (used when rescheduling). */
  ignoreBookingId?: string
}

/** Is the clinician working on this date under these rules? */
export function worksOn(rules: AvailabilityRules, clinicianId: string, date: string) {
  const wd = weekdayOf(date)
  const day = rules.hours[wd]
  return Boolean(day?.open) && (rules.clinicianDays[clinicianId] ?? []).includes(wd)
}

/**
 * Every candidate start time for one clinician on one day.
 * `taken: true` slots are kept (so the UI can show them faded) but can't be booked.
 * Slots outside opening hours, inside breaks or before the notice window are dropped.
 */
export function slotsForClinician(q: SlotQuery): Slot[] {
  const { rules, date, durationMin, clinicianId } = q
  if (!worksOn(rules, clinicianId, date)) return []
  const day = rules.hours[weekdayOf(date)]
  const open = toMin(day.start)
  const close = toMin(day.end)
  const wd = weekdayOf(date)
  const breaks = rules.breaks.filter((b) => b.days.includes(wd)).map((b) => [toMin(b.start), toMin(b.end)] as const)
  const earliest = date === q.now.date ? q.now.minutes + rules.minNoticeMin : date < q.now.date ? Infinity : -Infinity

  const busy = q.bookings
    .filter(
      (b) =>
        b.date === date &&
        b.clinicianId === clinicianId &&
        b.status !== "cancelled" &&
        b.id !== q.ignoreBookingId,
    )
    .map((b) => [toMin(b.start), toMin(b.end) + rules.bufferMin] as const)

  const out: Slot[] = []
  const step = Math.max(5, rules.slotLengthMin)
  for (let s = open; s + durationMin <= close; s += step) {
    const e = s + durationMin
    if (s < earliest) continue
    if (breaks.some(([b0, b1]) => overlaps(s, e, b0, b1))) continue
    const taken = busy.some(([b0, b1]) => overlaps(s, e + rules.bufferMin, b0, b1))
    out.push({ start: toHHMM(s), end: toHHMM(e), clinicianId, taken })
  }
  return out
}

/**
 * Slots for a treatment across one clinician or "any" of the eligible clinicians.
 * For "any", a start time is free if at least one eligible clinician is free then.
 */
export function slotsForDay(
  q: Omit<SlotQuery, "clinicianId"> & { clinicianIds: string[] },
): Slot[] {
  const byStart = new Map<string, Slot>()
  for (const id of q.clinicianIds) {
    for (const slot of slotsForClinician({ ...q, clinicianId: id })) {
      const existing = byStart.get(slot.start)
      if (!existing || (existing.taken && !slot.taken)) byStart.set(slot.start, slot)
    }
  }
  return [...byStart.values()].sort((a, b) => toMin(a.start) - toMin(b.start))
}

export const freeCount = (slots: Slot[]) => slots.filter((s) => !s.taken).length

/** Group slots for display. */
export function groupSlots(slots: Slot[]) {
  const groups: { label: string; slots: Slot[] }[] = [
    { label: "Morning", slots: [] },
    { label: "Afternoon", slots: [] },
    { label: "Evening", slots: [] },
  ]
  for (const s of slots) {
    const m = toMin(s.start)
    groups[m < 12 * 60 ? 0 : m < 17 * 60 ? 1 : 2].slots.push(s)
  }
  return groups.filter((g) => g.slots.length > 0)
}

/** Re-check one exact slot just before saving (guards against a race). */
export function isSlotFree(q: SlotQuery & { start: string }) {
  return slotsForClinician(q).some((s) => s.start === q.start && !s.taken)
}
