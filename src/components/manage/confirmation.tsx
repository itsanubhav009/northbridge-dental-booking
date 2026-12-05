"use client"

import Link from "next/link"
import { useState } from "react"
import { CalendarPlus, Check, Copy, Download, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import type { Booking } from "@/lib/types"
import type { StoreState } from "@/lib/store"
import { googleCalendarUrl, icsFor, outlookCalendarUrl } from "@/lib/calendar-links"
import { Button, buttonVariants } from "@/components/ui/button"
import { AppointmentCard } from "./appointment-card"
import { ReminderPreview } from "./reminder-preview"
import { SuccessCheck } from "./success-check"

export function Confirmation({ booking, store }: { booking: Booking; store: StoreState }) {
  const [copied, setCopied] = useState(false)
  const origin = typeof window === "undefined" ? "" : window.location.origin
  const manageHref = `/manage/${booking.ref}?t=${booking.token}`

  const downloadIcs = () => {
    const blob = new Blob([icsFor(booking, origin)], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `northbridge-${booking.ref}.ics`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  if (booking.status === "cancelled") {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-h1 font-extrabold text-ink">This appointment was cancelled</h1>
        <AppointmentCard booking={booking} />
        <Link href="/book" className={buttonVariants({ variant: "cta", size: "lg" })}>Book a new time</Link>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <SuccessCheck />
          <div>
            <h1 className="text-h1 font-extrabold text-ink" data-testid="confirmation-title">You&rsquo;re booked, {booking.firstName}</h1>
            <p className="mt-1 text-lg text-ink-muted">A confirmation is on its way to {booking.email}.</p>
          </div>
        </div>
        <AppointmentCard booking={booking} />

        <section aria-labelledby="cal-title" className="nb-card p-5">
          <h2 id="cal-title" className="flex items-center gap-2 font-bold text-ink">
            <CalendarPlus className="size-5 text-teal-700" aria-hidden="true" /> Add to your calendar
          </h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <Button variant="outline" onClick={downloadIcs} data-testid="download-ics">
              <Download /> Apple / .ics
            </Button>
            <a href={googleCalendarUrl(booking, origin)} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
              Google <ExternalLink className="size-4" />
            </a>
            <a href={outlookCalendarUrl(booking, origin)} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
              Outlook <ExternalLink className="size-4" />
            </a>
          </div>
        </section>

        <section aria-labelledby="manage-title" className="nb-card p-5">
          <h2 id="manage-title" className="font-bold text-ink">Need to change it?</h2>
          <p className="mt-1 text-[0.9375rem] text-ink-muted">Use your personal link to move or cancel. Free up to 24 hours before.</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link href={manageHref} className={buttonVariants({ variant: "default" })} data-testid="manage-link">
              Manage booking
            </Link>
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(origin + manageHref)
                  setCopied(true)
                  toast.success("Link copied")
                  setTimeout(() => setCopied(false), 2000)
                } catch {
                  toast.error("Couldn't copy. Long-press the Manage booking button instead.")
                }
              }}
            >
              {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
        </section>
      </div>

      <aside className="space-y-6">
        <div className="nb-card p-5" data-testid="reminder-preview">
          <ReminderPreview booking={booking} templates={store.templates} />
        </div>
        <div className="rounded-[var(--radius)] bg-mint-50 p-5">
          <h2 className="font-bold text-ink">Before you come</h2>
          <ul className="mt-3 space-y-2 text-[0.9375rem] text-ink-muted">
            <li>Arrive five minutes early{booking.newPatient ? " to fill in a short medical history form" : ""}.</li>
            <li>Bring a list of any medicines you take.</li>
            <li>Pay at the end of your visit, by card or phone.</li>
          </ul>
        </div>
      </aside>
    </div>
  )
}
