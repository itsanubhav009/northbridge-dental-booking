"use client"

import Link from "next/link"
import { Mail, MessageCircle, Phone, Smartphone } from "lucide-react"
import { toast } from "sonner"
import type { Booking, BookingStatus } from "@/lib/types"
import { actions } from "@/lib/store"
import { treatmentBySlug, formatPrice } from "@/lib/data/treatments"
import { clinicianById } from "@/lib/data/clinicians"
import { label12h, labelDayLong } from "@/lib/time"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "./status-badge"

const statusActions: { status: BookingStatus; label: string }[] = [
  { status: "arrived", label: "Mark arrived" },
  { status: "completed", label: "Completed" },
  { status: "no-show", label: "No-show" },
]

export function BookingDialog({ booking, onOpenChange }: { booking: Booking | null; onOpenChange: (o: boolean) => void }) {
  const t = booking ? treatmentBySlug(booking.treatmentSlug) : undefined
  const c = booking ? clinicianById(booking.clinicianId) : undefined
  const ReminderIcon = booking?.reminder === "email" ? Mail : booking?.reminder === "whatsapp" ? MessageCircle : Smartphone
  return (
    <Dialog open={Boolean(booking)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-lg">
        {booking && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2"><StatusBadge status={booking.status} /><span className="text-xs font-semibold text-ink-muted">Ref {booking.ref}</span></div>
              <DialogTitle className="text-xl font-bold">{booking.firstName} {booking.lastName}</DialogTitle>
              <DialogDescription>
                {t?.name} with {c?.name} · {labelDayLong(booking.date)}, {label12h(booking.start)}–{label12h(booking.end)}
              </DialogDescription>
            </DialogHeader>
            <dl className="grid grid-cols-2 gap-4 rounded-xl bg-mint-50 p-4 text-sm">
              <div><dt className="text-ink-muted">Price</dt><dd className="font-semibold text-ink">{t ? formatPrice(t) : ""}</dd></div>
              <div><dt className="text-ink-muted">Booked via</dt><dd className="font-semibold text-ink capitalize">{booking.source}</dd></div>
              <div><dt className="text-ink-muted">Patient</dt><dd className="font-semibold text-ink">{booking.newPatient ? "New" : "Returning"}</dd></div>
              <div><dt className="text-ink-muted">Reminders</dt><dd className="inline-flex items-center gap-1.5 font-semibold text-ink"><ReminderIcon className="size-3.5" aria-hidden="true" />{booking.reminder === "sms" ? "Text" : booking.reminder === "whatsapp" ? "WhatsApp" : "Email"}</dd></div>
              <div className="col-span-2"><dt className="text-ink-muted">Notes</dt><dd className="font-medium text-ink">{booking.notes || "None"}</dd></div>
            </dl>
            <div className="flex flex-wrap gap-2 text-sm">
              <a href={`tel:${booking.phone.replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 font-semibold text-ink hover:bg-mint-50"><Phone className="size-4" aria-hidden="true" />{booking.phone}</a>
              <a href={`mailto:${booking.email}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 font-semibold text-ink hover:bg-mint-50"><Mail className="size-4" aria-hidden="true" />{booking.email}</a>
            </div>
            {booking.status !== "cancelled" && (
              <div className="space-y-2 border-t border-line pt-4">
                <p className="text-sm font-semibold text-ink">Update status</p>
                <div className="grid grid-cols-3 gap-2">
                  {statusActions.map((a) => (
                    <Button
                      key={a.status}
                      size="sm"
                      variant={booking.status === a.status ? "default" : "outline"}
                      onClick={() => {
                        actions.updateBooking(booking.id, { status: a.status })
                        toast.success(`${booking.firstName} marked ${a.status.replace("-", " ")}`)
                        onOpenChange(false)
                      }}
                    >
                      {a.label}
                    </Button>
                  ))}
                </div>
                <div className="flex flex-wrap justify-between gap-2 pt-2">
                  <Link href={`/manage/${booking.ref}?t=${booking.token}`} className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-teal-800 hover:underline">
                    Open patient&rsquo;s manage page
                  </Link>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      actions.updateBooking(booking.id, { status: "cancelled", cancelledReason: "Cancelled by clinic" })
                      toast("Booking cancelled")
                      onOpenChange(false)
                    }}
                  >
                    Cancel booking
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
