import "server-only"
import { createSign } from "node:crypto"
import type { CalendarAdapter, IntegrationResult } from "./types"
import type { Booking } from "@/lib/types"
import { londonToUtc } from "@/lib/calendar-links"
import { treatmentBySlug } from "@/lib/data/treatments"
import { clinicianById } from "@/lib/data/clinicians"
import { clinic } from "@/lib/data/clinic"

const demo = (detail: string): IntegrationResult => ({ status: "demo", detail })

/** Cal.com v2 API. Needs CALCOM_API_KEY and CALCOM_EVENT_TYPE_ID. */
class CalComAdapter implements CalendarAdapter {
  readonly name = "Cal.com"
  constructor(private apiKey: string, private eventTypeId: number) {}
  async createEvent(b: Booking): Promise<IntegrationResult> {
    const res = await fetch("https://api.cal.com/v2/bookings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "cal-api-version": "2024-08-13",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        start: londonToUtc(b.date, b.start).toISOString(),
        eventTypeId: this.eventTypeId,
        attendee: { name: `${b.firstName} ${b.lastName}`, email: b.email, timeZone: "Europe/London", language: "en" },
        metadata: { northbridgeRef: b.ref },
      }),
    })
    if (!res.ok) return { status: "error", detail: `Cal.com responded ${res.status}` }
    const json = (await res.json()) as { data?: { uid?: string } }
    return { status: "sent", detail: "Booked in Cal.com", id: json.data?.uid }
  }
}

/** Google Calendar via a service account (JWT bearer flow, no SDK needed). */
class GoogleCalendarAdapter implements CalendarAdapter {
  readonly name = "Google Calendar"
  constructor(private calendarId: string, private clientEmail: string, private privateKey: string) {}

  private async token() {
    const now = Math.floor(Date.now() / 1000)
    const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url")
    const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
      iss: this.clientEmail,
      scope: "https://www.googleapis.com/auth/calendar.events",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })}`
    const signature = createSign("RSA-SHA256").update(unsigned).sign(this.privateKey, "base64url")
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: `${unsigned}.${signature}`,
      }),
    })
    if (!res.ok) throw new Error(`Google token ${res.status}`)
    return ((await res.json()) as { access_token: string }).access_token
  }

  async createEvent(b: Booking, origin: string): Promise<IntegrationResult> {
    try {
      const token = await this.token()
      const t = treatmentBySlug(b.treatmentSlug)
      const res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(this.calendarId)}/events`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            summary: `${t?.name ?? "Appointment"} · ${b.firstName} ${b.lastName}`,
            description: `Ref ${b.ref}\nClinician: ${clinicianById(b.clinicianId)?.name}\nPhone: ${b.phone}\nNotes: ${b.notes || "none"}\nManage: ${origin}/manage/${b.ref}`,
            location: `${clinic.name}, ${clinic.area}`,
            start: { dateTime: londonToUtc(b.date, b.start).toISOString(), timeZone: "Europe/London" },
            end: { dateTime: londonToUtc(b.date, b.end).toISOString(), timeZone: "Europe/London" },
            extendedProperties: { private: { northbridgeRef: b.ref } },
          }),
        },
      )
      if (!res.ok) return { status: "error", detail: `Google Calendar responded ${res.status}` }
      const json = (await res.json()) as { id?: string }
      return { status: "sent", detail: "Added to Google Calendar", id: json.id }
    } catch (e) {
      return { status: "error", detail: e instanceof Error ? e.message : "Google Calendar failed" }
    }
  }
}

class DemoCalendar implements CalendarAdapter {
  readonly name = "Demo calendar"
  async createEvent(): Promise<IntegrationResult> {
    return demo("Saved in this browser. Set CALCOM_* or GOOGLE_* env vars to sync a real calendar.")
  }
}

export function getCalendarAdapter(env = process.env): CalendarAdapter {
  if (env.CALCOM_API_KEY && env.CALCOM_EVENT_TYPE_ID) {
    return new CalComAdapter(env.CALCOM_API_KEY, Number(env.CALCOM_EVENT_TYPE_ID))
  }
  if (env.GOOGLE_CALENDAR_ID && env.GOOGLE_SERVICE_ACCOUNT_EMAIL && env.GOOGLE_PRIVATE_KEY) {
    return new GoogleCalendarAdapter(
      env.GOOGLE_CALENDAR_ID,
      env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    )
  }
  return new DemoCalendar()
}
