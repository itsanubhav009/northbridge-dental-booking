"use client"

import { useCallback, useEffect, useId, useState } from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowRight, Loader2, Lock } from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"
import { actions, useClinicNow, useStore } from "@/lib/store"
import { isSlotFree } from "@/lib/availability"
import { treatmentBySlug, formatPrice } from "@/lib/data/treatments"
import { label12h, labelDayShort } from "@/lib/time"
import type { Booking } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { BookingProgress } from "./progress"
import { BookingSummary } from "./summary"
import { StepTreatment } from "./step-treatment"
import { StepClinician } from "./step-clinician"
import { StepSlot, SlotSkeleton } from "./step-slot"
import { StepDetails, type DetailsValues } from "./step-details"
import { eligibleClinicians, type Draft } from "./flow-state"

const emptyDetails: DetailsValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  newPatient: true,
  reminder: "whatsapp",
  notes: "",
}

export function BookingFlow({
  variant,
  initialTreatment,
  onBooked,
  closeButton,
}: {
  variant: "page" | "sheet"
  initialTreatment?: string
  onBooked?: (b: Booking) => void
  closeButton?: React.ReactNode
}) {
  const store = useStore()
  const now = useClinicNow()
  const router = useRouter()
  const reduce = useReducedMotion()
  const formId = useId()
  const validInitial = initialTreatment && treatmentBySlug(initialTreatment) ? initialTreatment : undefined
  const [step, setStep] = useState(validInitial ? 1 : 0)
  const [dir, setDir] = useState(1)
  const [draft, setDraft] = useState<Draft>({ treatmentSlug: validInitial })
  const [details, setDetails] = useState<DetailsValues>(emptyDetails)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const go = useCallback((n: number) => {
    setDir(n > step ? 1 : -1)
    setStep(n)
    setError(null)
  }, [step])

  // Scroll the page variant back to the top of the flow on step change.
  useEffect(() => {
    if (variant === "page") document.getElementById("booking-flow")?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" })
    else document.getElementById("booking-sheet-body")?.scrollTo({ top: 0 })
  }, [step, variant, reduce])

  const onDate = useCallback((d: string) => setDraft((x) => ({ ...x, date: d, slot: x.date === d ? x.slot : undefined })), [])

  if (!store || !now) return <FlowSkeleton variant={variant} />

  const t = draft.treatmentSlug ? treatmentBySlug(draft.treatmentSlug) : undefined

  const submit = async () => {
    if (!draft.treatmentSlug || !draft.date || !draft.slot || !t) return
    setSubmitting(true)
    setError(null)
    // Race check: someone may have taken the slot while the form was open.
    const candidates = draft.clinicianChoice === "any"
      ? [draft.slot.clinicianId, ...eligibleClinicians(draft.treatmentSlug, "any").filter((id) => id !== draft.slot!.clinicianId)]
      : [draft.clinicianChoice!]
    const clinicianId = candidates.find((id) =>
      isSlotFree({ date: draft.date!, start: draft.slot!.start, durationMin: t.durationMin, clinicianId: id, rules: store.rules, bookings: store.bookings, now }),
    )
    if (!clinicianId) {
      setSubmitting(false)
      setError(`${label12h(draft.slot.start)} on ${labelDayShort(draft.date)} was booked by someone else a moment ago. Please choose another time.`)
      setDraft((x) => ({ ...x, slot: undefined }))
      go(2)
      return
    }
    const booking = actions.createBooking({
      treatmentSlug: draft.treatmentSlug,
      clinicianId,
      date: draft.date,
      start: draft.slot.start,
      end: draft.slot.end,
      ...details,
      firstName: details.firstName.trim(),
      lastName: details.lastName.trim(),
      email: details.email.trim(),
      phone: details.phone.trim(),
    })
    // Push to real integrations if configured. Never blocks the visitor.
    fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ booking, templates: store.templates }),
      keepalive: true,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res) sessionStorage.setItem(`nb:integrations:${booking.ref}`, JSON.stringify(res))
      })
      .catch(() => {})
    toast.success("Booked", { description: `${t.name}, ${labelDayShort(booking.date)} at ${label12h(booking.start)}` })
    onBooked?.(booking)
    router.push(`/booking/${booking.ref}?t=${booking.token}`)
  }

  const canContinue = step === 2 ? Boolean(draft.slot) : step === 3
  const isSheet = variant === "sheet"

  const body = (
    <AnimatePresence mode="wait" initial={false} custom={dir}>
      <motion.div
        key={step}
        custom={dir}
        initial={{ opacity: 0, x: reduce ? 0 : dir * 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: reduce ? 0 : dir * -24 }}
        transition={{ duration: reduce ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        {error && (
          <p role="alert" className="mb-4 rounded-xl bg-coral-100 px-4 py-3 text-sm font-medium text-[#8a2e14]">
            {error}
          </p>
        )}
        {step === 0 && (
          <StepTreatment
            value={draft.treatmentSlug}
            onSelect={(slug) => {
              setDraft({ treatmentSlug: slug })
              setTimeout(() => go(1), reduce ? 0 : 160)
            }}
          />
        )}
        {step === 1 && draft.treatmentSlug && (
          <StepClinician
            store={store}
            now={now}
            treatmentSlug={draft.treatmentSlug}
            value={draft.clinicianChoice}
            onSelect={(id) => {
              setDraft((x) => ({ ...x, clinicianChoice: id, date: undefined, slot: undefined }))
              setTimeout(() => go(2), reduce ? 0 : 160)
            }}
          />
        )}
        {step === 2 && draft.treatmentSlug && (
          <StepSlot
            store={store}
            now={now}
            treatmentSlug={draft.treatmentSlug}
            clinicianChoice={draft.clinicianChoice}
            date={draft.date}
            selected={draft.slot}
            onDate={onDate}
            onSelect={(s) => setDraft((x) => ({ ...x, slot: s }))}
          />
        )}
        {step === 3 && (
          <div className="space-y-6">
            {isSheet && (
              <div className="rounded-2xl bg-mint-50 p-4">
                <BookingSummary draft={draft} onEdit={go} />
              </div>
            )}
            <StepDetails values={details} onChange={setDetails} onSubmit={submit} submitting={submitting} formId={formId} />
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )

  const footer = (step === 2 || step === 3) && (
    <div className={cn("flex items-center gap-3", isSheet ? "border-t border-line bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" : "mt-8")}>
      {t && (
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-bold text-ink nb-tnum">{formatPrice(t)}</p>
          <p className="truncate text-ink-muted">
            {draft.slot && draft.date ? `${labelDayShort(draft.date)} · ${label12h(draft.slot.start)}` : "Choose a time"}
          </p>
        </div>
      )}
      {step === 2 ? (
        <Button size="lg" variant="cta" disabled={!canContinue} onClick={() => go(3)} data-testid="continue">
          Continue <ArrowRight />
        </Button>
      ) : (
        <Button size="lg" variant="cta" type="submit" form={formId} disabled={submitting} data-testid="confirm">
          {submitting ? <Loader2 className="animate-spin" /> : <Lock className="size-4" />}
          {submitting ? "Booking…" : "Confirm booking"}
        </Button>
      )}
    </div>
  )

  if (isSheet) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div className="sticky top-0 z-10 shrink-0 border-b border-line">
          <BookingProgress step={step} onBack={() => go(step - 1)} onClose={closeButton} compact />
        </div>
        <div id="booking-sheet-body" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
          {body}
        </div>
        {footer}
      </div>
    )
  }

  return (
    <div id="booking-flow" className="grid scroll-mt-24 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="nb-card overflow-hidden">
        <div className="border-b border-line">
          <BookingProgress step={step} onBack={() => go(step - 1)} />
        </div>
        <div className="p-5 md:p-8">
          {body}
          {footer}
        </div>
      </div>
      <aside className="nb-card hidden p-6 lg:sticky lg:top-24 lg:block" aria-label="Booking summary">
        <h2 className="mb-4 text-sm font-bold tracking-[0.12em] text-teal-700 uppercase">Your appointment</h2>
        <BookingSummary draft={draft} onEdit={(s) => s < step && go(s)} />
        <div className="mt-5 rounded-xl bg-mint-50 p-4 text-sm text-ink-muted">
          <p className="font-semibold text-ink">Free changes up to 24 hours before</p>
          <p className="mt-1">You&rsquo;ll get a link to move or cancel in your confirmation.</p>
        </div>
      </aside>
    </div>
  )
}

function FlowSkeleton({ variant }: { variant: "page" | "sheet" }) {
  return (
    <div className={cn(variant === "page" ? "nb-card p-6 md:p-8" : "p-4")} aria-busy="true" aria-label="Loading booking">
      <Skeleton className="mb-6 h-2 w-full rounded-full" />
      <SlotSkeleton />
    </div>
  )
}
