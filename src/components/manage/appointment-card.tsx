import { CalendarDays, Clock, MapPin } from "lucide-react"
import type { Booking } from "@/lib/types"
import { treatmentBySlug, formatPrice } from "@/lib/data/treatments"
import { clinicianById } from "@/lib/data/clinicians"
import { clinic } from "@/lib/data/clinic"
import { InitialsAvatar } from "@/components/site/avatar"
import { TreatmentIcon } from "@/components/booking/treatment-icon"
import { label12h, labelDayLong } from "@/lib/time"

export function AppointmentCard({ booking }: { booking: Booking }) {
  const t = treatmentBySlug(booking.treatmentSlug)
  const c = clinicianById(booking.clinicianId)
  const cancelled = booking.status === "cancelled"
  return (
    <div className={`nb-card overflow-hidden ${cancelled ? "opacity-75" : ""}`}>
      <div className="flex items-center gap-4 border-b border-line bg-mint-50 p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-800 text-white" aria-hidden="true">
          <TreatmentIcon slug={booking.treatmentSlug} className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-lg font-bold text-ink ${cancelled ? "line-through" : ""}`}>{t?.name}</p>
          <p className="text-sm text-ink-muted">
            {t?.durationMin} min · {t ? formatPrice(t) : ""} · Ref <span className="font-semibold text-ink">{booking.ref}</span>
          </p>
        </div>
      </div>
      <dl className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <CalendarDays className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden="true" />
          <div>
            <dt className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Date</dt>
            <dd className="font-semibold text-ink">{labelDayLong(booking.date)}</dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Clock className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden="true" />
          <div>
            <dt className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Time</dt>
            <dd className="font-semibold text-ink nb-tnum">{label12h(booking.start)} – {label12h(booking.end)} <span className="text-sm font-medium text-ink-muted">UK time</span></dd>
          </div>
        </div>
        {c && (
          <div className="flex items-start gap-3">
            <InitialsAvatar clinician={c} size="sm" className="mt-0.5" />
            <div>
              <dt className="text-xs font-semibold tracking-wide text-ink-muted uppercase">With</dt>
              <dd className="font-semibold text-ink">{c.name}</dd>
            </div>
          </div>
        )}
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden="true" />
          <div>
            <dt className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Where</dt>
            <dd className="font-semibold text-ink">{clinic.name}, {clinic.area}</dd>
          </div>
        </div>
      </dl>
    </div>
  )
}
