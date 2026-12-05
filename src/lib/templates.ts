import type { Booking, ReminderTemplates } from "@/lib/types"
import { clinicianById } from "@/lib/data/clinicians"
import { treatmentBySlug } from "@/lib/data/treatments"
import { clinic } from "@/lib/data/clinic"
import { label12h, labelDayLong } from "@/lib/time"

export const defaultTemplates: ReminderTemplates = {
  sms: "Hi {first_name}, this is a reminder of your {treatment} at {clinic} on {date} at {time} with {clinician}. Need to change it? {manage_link}",
  whatsapp:
    "Hi {first_name}, see you {date} at {time} for your {treatment} with {clinician}.\n\nWe're in {area}. Reply here with any questions, or move your appointment: {manage_link}",
  emailSubject: "Your {treatment} on {date} at {time}",
  emailBody:
    "Hi {first_name},\n\nYour {treatment} with {clinician} is booked for {date} at {time}.\n\nPlease arrive five minutes early. If you need to move or cancel, use this link: {manage_link}\n\nSee you soon,\n{clinic}",
  send24h: true,
  send2h: true,
}

export const TEMPLATE_VARIABLES = [
  { key: "first_name", label: "First name" },
  { key: "treatment", label: "Treatment" },
  { key: "date", label: "Date" },
  { key: "time", label: "Time" },
  { key: "clinician", label: "Clinician" },
  { key: "clinic", label: "Clinic name" },
  { key: "area", label: "Area" },
  { key: "manage_link", label: "Manage link" },
] as const

export function templateVars(b: Pick<Booking, "firstName" | "treatmentSlug" | "date" | "start" | "clinicianId" | "ref" | "token">, origin: string) {
  return {
    first_name: b.firstName || "there",
    treatment: treatmentBySlug(b.treatmentSlug)?.name.toLowerCase() ?? "appointment",
    date: labelDayLong(b.date),
    time: label12h(b.start),
    clinician: clinicianById(b.clinicianId)?.name ?? "our team",
    clinic: clinic.name,
    area: clinic.area,
    manage_link: `${origin}/manage/${b.ref}?t=${b.token}`,
  } satisfies Record<(typeof TEMPLATE_VARIABLES)[number]["key"], string>
}

export function renderTemplate(template: string, vars: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? vars[key] : m))
}

/** GSM-7 SMS segment count (approximate: treats any non-ASCII as UCS-2). */
export function smsSegments(text: string) {
  const unicode = /[^\x00-\x7F£€]/.test(text)
  const single = unicode ? 70 : 160
  const multi = unicode ? 67 : 153
  if (text.length <= single) return { segments: 1, perSegment: single, unicode }
  return { segments: Math.ceil(text.length / multi), perSegment: multi, unicode }
}
