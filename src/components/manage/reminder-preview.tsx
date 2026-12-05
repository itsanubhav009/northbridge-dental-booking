"use client"

import { useEffect, useState } from "react"
import { Mail, MessageCircle, Smartphone } from "lucide-react"
import type { Booking, ReminderTemplates } from "@/lib/types"
import { renderTemplate, templateVars } from "@/lib/templates"
import { label12h } from "@/lib/time"

type IntegrationStatus = { status: "demo" | "sent" | "error"; adapter: string; detail: string }

export function ReminderPreview({ booking, templates }: { booking: Booking; templates: ReminderTemplates }) {
  const [origin, setOrigin] = useState("https://northbridge-dental-booking.vercel.app")
  const [status, setStatus] = useState<IntegrationStatus | null>(null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser-only values after mount
    setOrigin(window.location.origin)
    try {
      const raw = sessionStorage.getItem(`nb:integrations:${booking.ref}`)
      if (raw) {
        const res = JSON.parse(raw)
        setStatus(booking.reminder === "email" ? res.email : res.confirmation)
      }
    } catch {
      /* ignore */
    }
  }, [booking.ref, booking.reminder])

  const vars = templateVars(booking, origin)
  const channel = booking.reminder
  const Icon = channel === "email" ? Mail : channel === "whatsapp" ? MessageCircle : Smartphone
  const text =
    channel === "email"
      ? renderTemplate(templates.emailBody, vars)
      : renderTemplate(channel === "whatsapp" ? templates.whatsapp : templates.sms, vars)
  const subject = renderTemplate(templates.emailSubject, vars)

  const schedule = [templates.send24h && "the day before", templates.send2h && "2 hours before"].filter(Boolean).join(" and ")

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-bold text-ink">
          <Icon className="size-5 text-teal-700" aria-hidden="true" />
          Your {channel === "whatsapp" ? "WhatsApp" : channel === "email" ? "email" : "text"} reminder
        </h2>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status?.status === "sent" ? "bg-mint-100 text-teal-900" : "bg-mint-50 text-ink-muted ring-1 ring-line"}`}
        >
          {status?.status === "sent" ? `Sent via ${status.adapter}` : "Preview"}
        </span>
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        {schedule ? `We'll send this ${schedule}, at ${label12h(booking.start)}.` : "Reminders are switched off by the clinic."}
      </p>
      {/* Phone-style preview. Our own design, not a copy of any messaging app. */}
      <div className="mt-4 rounded-[1.5rem] bg-[#eef5f3] p-4 ring-1 ring-line">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink-muted">
          <span className="grid size-6 place-items-center rounded-full bg-teal-800 text-[0.625rem] font-bold text-white" aria-hidden="true">NB</span>
          Northbridge Dental
        </div>
        {channel === "email" && <p className="mb-2 text-sm font-bold text-ink">{subject}</p>}
        <p className="max-w-[34ch] rounded-2xl rounded-tl-md bg-white px-4 py-3 text-[0.9375rem] leading-relaxed whitespace-pre-line text-ink shadow-nb-xs [overflow-wrap:anywhere]">
          {text}
        </p>
      </div>
    </div>
  )
}
