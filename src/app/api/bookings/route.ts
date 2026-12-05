import { getCalendarAdapter } from "@/lib/integrations/calendar"
import { getReminderAdapter } from "@/lib/integrations/reminders"
import { getEmailAdapter } from "@/lib/integrations/email"
import { clientIp, rateLimit } from "@/lib/rate-limit"
import { londonToUtc } from "@/lib/calendar-links"
import { renderTemplate, templateVars, defaultTemplates } from "@/lib/templates"
import type { Booking, ReminderTemplates } from "@/lib/types"

/**
 * Called after a booking is saved in the browser. Pushes it to whichever real
 * integrations are configured. With no env vars set, every adapter answers "demo".
 */
export async function POST(req: Request) {
  const limit = rateLimit(`book:${clientIp(req)}`, 10, 60_000)
  if (!limit.ok) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 })

  let body: { booking?: Booking; templates?: Partial<ReminderTemplates> }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 })
  }
  const b = body.booking
  const valid =
    b &&
    typeof b.ref === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(b.date) &&
    /^\d{2}:\d{2}$/.test(b.start) &&
    /^\d{2}:\d{2}$/.test(b.end) &&
    typeof b.email === "string" &&
    b.email.includes("@")
  if (!valid) return Response.json({ error: "Missing or invalid booking fields" }, { status: 422 })

  const origin = new URL(req.url).origin
  const t = { ...defaultTemplates, ...(body.templates ?? {}) }
  const vars = templateVars(b, origin)
  const start = londonToUtc(b.date, b.start)
  const reminderTimes = [
    ...(t.send24h ? [new Date(start.getTime() - 24 * 3_600_000)] : []),
    ...(t.send2h ? [new Date(start.getTime() - 2 * 3_600_000)] : []),
  ]
  const text = renderTemplate(b.reminder === "whatsapp" ? t.whatsapp : t.sms, vars)

  const calendar = getCalendarAdapter()
  const reminders = getReminderAdapter()
  const email = getEmailAdapter()

  const settle = async <T,>(p: Promise<T>) => {
    try {
      return await p
    } catch (e) {
      return { status: "error" as const, detail: e instanceof Error ? e.message : "Failed" }
    }
  }

  const [cal, confirmation, scheduled, mail] = await Promise.all([
    settle(calendar.createEvent(b, origin)),
    settle(reminders.sendConfirmation(b, text)),
    settle(reminders.scheduleReminders(b, text, reminderTimes)),
    settle(email.send(b.email, renderTemplate(t.emailSubject, vars), renderTemplate(t.emailBody, vars))),
  ])

  return Response.json({
    ref: b.ref,
    calendar: { adapter: calendar.name, ...cal },
    confirmation: { adapter: reminders.name, ...confirmation },
    reminders: { adapter: reminders.name, ...scheduled },
    email: { adapter: email.name, ...mail },
  })
}
