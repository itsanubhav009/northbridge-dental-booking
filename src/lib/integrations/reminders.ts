import "server-only"
import type { IntegrationResult, ReminderAdapter } from "./types"
import type { Booking } from "@/lib/types"

/** Twilio Programmable Messaging for SMS and WhatsApp (REST, no SDK). */
class TwilioAdapter implements ReminderAdapter {
  readonly name = "Twilio"
  constructor(
    private sid: string,
    private token: string,
    private smsFrom?: string,
    private whatsappFrom?: string,
    private messagingServiceSid?: string,
  ) {}

  private toE164(phone: string) {
    const digits = phone.replace(/[^\d+]/g, "")
    if (digits.startsWith("+")) return digits
    if (digits.startsWith("0")) return `+44${digits.slice(1)}`
    return `+${digits}`
  }

  private async post(params: Record<string, string>): Promise<IntegrationResult> {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${this.sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${this.sid}:${this.token}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(params),
    })
    if (!res.ok) return { status: "error", detail: `Twilio responded ${res.status}` }
    const json = (await res.json()) as { sid?: string }
    return { status: "sent", detail: "Message accepted by Twilio", id: json.sid }
  }

  private route(b: Booking) {
    const wa = b.reminder === "whatsapp" && this.whatsappFrom
    return {
      To: wa ? `whatsapp:${this.toE164(b.phone)}` : this.toE164(b.phone),
      From: wa ? `whatsapp:${this.whatsappFrom}` : (this.smsFrom ?? ""),
    }
  }

  async sendConfirmation(b: Booking, text: string) {
    if (b.reminder === "email") return { status: "demo", detail: "Patient chose email reminders" } as const
    return this.post({ ...this.route(b), Body: text })
  }

  async scheduleReminders(b: Booking, text: string, when: Date[]): Promise<IntegrationResult> {
    if (b.reminder === "email") return { status: "demo", detail: "Patient chose email reminders" }
    // Twilio only schedules through a Messaging Service, 15 minutes to 35 days ahead.
    if (!this.messagingServiceSid) {
      return { status: "demo", detail: "Set TWILIO_MESSAGING_SERVICE_SID to schedule reminders" }
    }
    const { To } = this.route(b)
    const soon = Date.now() + 16 * 60_000
    const results = await Promise.all(
      when
        .filter((d) => d.getTime() > soon)
        .map((d) =>
          this.post({
            To,
            MessagingServiceSid: this.messagingServiceSid!,
            Body: text,
            ScheduleType: "fixed",
            SendAt: d.toISOString(),
          }),
        ),
    )
    const failed = results.find((r) => r.status === "error")
    return failed ?? { status: "sent", detail: `${results.length} reminder(s) scheduled` }
  }
}

class DemoReminders implements ReminderAdapter {
  readonly name = "Demo reminders"
  async sendConfirmation(): Promise<IntegrationResult> {
    return { status: "demo", detail: "Preview only. Set TWILIO_* env vars to send real SMS/WhatsApp." }
  }
  async scheduleReminders(): Promise<IntegrationResult> {
    return { status: "demo", detail: "Preview only. Set TWILIO_* env vars to schedule reminders." }
  }
}

export function getReminderAdapter(env = process.env): ReminderAdapter {
  if (env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && (env.TWILIO_SMS_FROM || env.TWILIO_WHATSAPP_FROM)) {
    return new TwilioAdapter(
      env.TWILIO_ACCOUNT_SID,
      env.TWILIO_AUTH_TOKEN,
      env.TWILIO_SMS_FROM,
      env.TWILIO_WHATSAPP_FROM,
      env.TWILIO_MESSAGING_SERVICE_SID,
    )
  }
  return new DemoReminders()
}
