"use client"

import Link from "next/link"
import { useState } from "react"
import { CalendarClock, CircleAlert, XCircle } from "lucide-react"
import { toast } from "sonner"
import type { Booking, Slot } from "@/lib/types"
import { actions, useClinicNow, type StoreState } from "@/lib/store"
import { isSlotFree } from "@/lib/availability"
import { treatmentBySlug } from "@/lib/data/treatments"
import { daysBetween, label12h, labelDayShort, toMin } from "@/lib/time"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { AppointmentCard } from "./appointment-card"
import { StepSlot } from "@/components/booking/step-slot"

const reasons = ["I can't make this time", "I'm feeling better", "I booked somewhere else", "Something else"]

export function ManageBooking({ booking, store }: { booking: Booking; store: StoreState }) {
  const now = useClinicNow()
  const [mode, setMode] = useState<"view" | "reschedule">("view")
  const [date, setDate] = useState<string | undefined>()
  const [slot, setSlot] = useState<Slot | undefined>()
  const [reason, setReason] = useState(reasons[0])
  const [error, setError] = useState<string | null>(null)
  const t = treatmentBySlug(booking.treatmentSlug)
  const hoursAway = now ? (daysBetween(now.date, booking.date) * 1440 + toMin(booking.start) - now.minutes) / 60 : 48
  const late = hoursAway < 24
  const past = hoursAway < 0

  if (booking.status === "cancelled") {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center gap-3">
          <XCircle className="size-8 text-[#b42318]" aria-hidden="true" />
          <h1 className="text-h1 font-extrabold text-ink" data-testid="cancelled-title">Appointment cancelled</h1>
        </div>
        <AppointmentCard booking={booking} />
        <p className="text-ink-muted">The time has been released for other patients. {booking.cancelledReason ? `Reason: ${booking.cancelledReason}.` : ""}</p>
        <Link href={`/book?treatment=${booking.treatmentSlug}`} className={buttonVariants({ variant: "cta", size: "lg" })}>Book a new time</Link>
      </div>
    )
  }

  const confirmReschedule = () => {
    if (!slot || !date || !t || !now) return
    const clinicianId = [booking.clinicianId, ...t.clinicianIds.filter((id) => id !== booking.clinicianId)].find(
      (id) =>
        (slot.clinicianId === id || id === booking.clinicianId) &&
        isSlotFree({ date, start: slot.start, durationMin: t.durationMin, clinicianId: id, rules: store.rules, bookings: store.bookings, now, ignoreBookingId: booking.id }),
    )
    if (!clinicianId) {
      setError(`${label12h(slot.start)} was just taken. Please pick another time.`)
      setSlot(undefined)
      return
    }
    actions.updateBooking(booking.id, {
      date,
      start: slot.start,
      end: slot.end,
      clinicianId,
      rescheduledFrom: `${booking.date} ${booking.start}`,
    })
    toast.success("Appointment moved", { description: `${labelDayShort(date)} at ${label12h(slot.start)}` })
    setMode("view")
    setSlot(undefined)
    setDate(undefined)
    setError(null)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="nb-eyebrow">Manage booking</p>
        <h1 className="mt-2 text-h1 font-extrabold text-ink">Hi {booking.firstName}, here&rsquo;s your appointment</h1>
        {booking.rescheduledFrom && <p className="mt-2 text-sm text-ink-muted">Moved from {booking.rescheduledFrom.replace(" ", " at ")}.</p>}
      </div>
      <AppointmentCard booking={booking} />

      {past ? (
        <p className="rounded-xl bg-mint-50 p-4 text-ink-muted">This appointment has already taken place.</p>
      ) : mode === "view" ? (
        <>
          {late && (
            <p className="flex gap-3 rounded-xl bg-coral-100 p-4 text-[0.9375rem] text-[#8a2e14]">
              <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              Your appointment is less than 24 hours away. You can still change it, but the clinic may charge 50% of the fee.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Button size="lg" variant="default" onClick={() => setMode("reschedule")} data-testid="reschedule">
              <CalendarClock /> Move to another time
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="lg" variant="destructive" data-testid="cancel">
                  <XCircle /> Cancel appointment
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel your {t?.name.toLowerCase()}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {labelDayShort(booking.date)} at {label12h(booking.start)}. The time goes back on sale straight away.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <fieldset className="space-y-2">
                  <legend className="mb-2 text-sm font-semibold text-ink">Why are you cancelling? (helps the clinic)</legend>
                  {reasons.map((r) => (
                    <label key={r} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 text-[0.9375rem] has-[:checked]:border-teal-800 has-[:checked]:bg-mint-50">
                      <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="size-4 accent-[var(--nb-teal-800)]" />
                      {r}
                    </label>
                  ))}
                </fieldset>
                <AlertDialogFooter>
                  <AlertDialogCancel className="h-11">Keep it</AlertDialogCancel>
                  <AlertDialogAction
                    className="h-11 bg-[#b42318] text-white hover:bg-[#912018]"
                    data-testid="confirm-cancel"
                    onClick={() => {
                      actions.updateBooking(booking.id, { status: "cancelled", cancelledReason: reason })
                      toast("Appointment cancelled", { description: "We've released the time." })
                    }}
                  >
                    Yes, cancel it
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </>
      ) : (
        now && (
          <div className="nb-card p-5 md:p-7">
            {error && <p role="alert" className="mb-4 rounded-xl bg-coral-100 px-4 py-3 text-sm font-medium text-[#8a2e14]">{error}</p>}
            <StepSlot
              store={store}
              now={now}
              treatmentSlug={booking.treatmentSlug}
              clinicianChoice={booking.clinicianId}
              date={date}
              selected={slot}
              onDate={(d) => {
                setDate(d)
                setSlot(undefined)
              }}
              onSelect={setSlot}
              ignoreBookingId={booking.id}
              live={false}
            />
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" size="lg" onClick={() => { setMode("view"); setSlot(undefined); setError(null) }}>Keep current time</Button>
              <Button variant="cta" size="lg" disabled={!slot} onClick={confirmReschedule} data-testid="confirm-reschedule">
                {slot && date ? `Move to ${labelDayShort(date)}, ${label12h(slot.start)}` : "Choose a new time"}
              </Button>
            </div>
          </div>
        )
      )}
    </div>
  )
}
