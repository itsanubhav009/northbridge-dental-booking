import type { Booking } from "@/lib/types"
import { CLINIC_TZ } from "@/lib/time"
import { clinic } from "@/lib/data/clinic"
import { treatmentBySlug } from "@/lib/data/treatments"
import { clinicianById } from "@/lib/data/clinicians"

/** Convert a London wall-clock date + time to a UTC Date (handles BST/GMT). */
export function londonToUtc(date: string, hhmm: string) {
  const [y, mo, d] = date.split("-").map(Number)
  const [h, mi] = hhmm.split(":").map(Number)
  const guess = Date.UTC(y, mo - 1, d, h, mi)
  const shown = new Intl.DateTimeFormat("en-GB", {
    timeZone: CLINIC_TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(guess))
  const g = (t: string) => Number(shown.find((p) => p.type === t)?.value)
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"))
  return new Date(guess - (asUtc - guess))
}

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")

function describe(b: Booking, origin: string) {
  const t = treatmentBySlug(b.treatmentSlug)
  const c = clinicianById(b.clinicianId)
  return {
    title: `${t?.name ?? "Appointment"} at ${clinic.name}`,
    details: `With ${c?.name ?? "our team"}. Booking ref ${b.ref}. Change or cancel: ${origin}/manage/${b.ref}?t=${b.token}`,
    location: `${clinic.name}, ${clinic.area}`,
    start: londonToUtc(b.date, b.start),
    end: londonToUtc(b.date, b.end),
  }
}

export function icsFor(b: Booking, origin: string) {
  const d = describe(b, origin)
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n")
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Northbridge//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}@northbridge.example.com`,
    `DTSTAMP:${stamp(new Date(b.createdAt))}`,
    `DTSTART:${stamp(d.start)}`,
    `DTEND:${stamp(d.end)}`,
    `SUMMARY:${esc(d.title)}`,
    `DESCRIPTION:${esc(d.details)}`,
    `LOCATION:${esc(d.location)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(d.title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
}

export function googleCalendarUrl(b: Booking, origin: string) {
  const d = describe(b, origin)
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: d.title,
    dates: `${stamp(d.start)}/${stamp(d.end)}`,
    details: d.details,
    location: d.location,
  })
  return `https://calendar.google.com/calendar/render?${p.toString()}`
}

export function outlookCalendarUrl(b: Booking, origin: string) {
  const d = describe(b, origin)
  const p = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: d.title,
    startdt: d.start.toISOString(),
    enddt: d.end.toISOString(),
    body: d.details,
    location: d.location,
  })
  return `https://outlook.live.com/calendar/0/deeplink/compose?${p.toString()}`
}
