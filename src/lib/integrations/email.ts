import "server-only"
import type { EmailAdapter, IntegrationResult } from "./types"

/** Resend REST API. Needs RESEND_API_KEY and RESEND_FROM (a verified sender). */
class ResendAdapter implements EmailAdapter {
  readonly name = "Resend"
  constructor(private apiKey: string, private from: string) {}
  async send(to: string, subject: string, text: string, scheduledAt?: Date): Promise<IntegrationResult> {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: this.from,
        to: [to],
        subject,
        text,
        ...(scheduledAt ? { scheduled_at: scheduledAt.toISOString() } : {}),
      }),
    })
    if (!res.ok) return { status: "error", detail: `Resend responded ${res.status}` }
    const json = (await res.json()) as { id?: string }
    return { status: "sent", detail: scheduledAt ? "Email scheduled" : "Email sent", id: json.id }
  }
}

class DemoEmail implements EmailAdapter {
  readonly name = "Demo email"
  async send(): Promise<IntegrationResult> {
    return { status: "demo", detail: "Preview only. Set RESEND_API_KEY and RESEND_FROM to send email." }
  }
}

export function getEmailAdapter(env = process.env): EmailAdapter {
  if (env.RESEND_API_KEY && env.RESEND_FROM) return new ResendAdapter(env.RESEND_API_KEY, env.RESEND_FROM)
  return new DemoEmail()
}
