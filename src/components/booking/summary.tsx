"use client"

import { CalendarDays, Clock, Stethoscope } from "lucide-react"
import type { Draft } from "./flow-state"
import { treatmentBySlug, formatPrice } from "@/lib/data/treatments"
import { clinicianById } from "@/lib/data/clinicians"
import { InitialsAvatar } from "@/components/site/avatar"
import { label12h, labelDayLong } from "@/lib/time"

function Row({ step, label, children, onEdit }: { step: number; label: string; children: React.ReactNode; onEdit?: (step: number) => void }) {
  return (
    <div className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">{label}</p>
        <div className="mt-1 text-[0.9375rem] font-semibold text-ink">{children}</div>
      </div>
      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(step)}
          className="-my-1 min-h-11 rounded-lg px-2 text-sm font-semibold text-teal-800 hover:bg-mint-50"
        >
          Change<span className="sr-only"> {label.toLowerCase()}</span>
        </button>
      )}
    </div>
  )
}

export function BookingSummary({ draft, onEdit }: { draft: Draft; onEdit?: (step: number) => void }) {
  const t = draft.treatmentSlug ? treatmentBySlug(draft.treatmentSlug) : undefined
  const c =
    draft.slot && draft.clinicianChoice === "any"
      ? clinicianById(draft.slot.clinicianId)
      : draft.clinicianChoice && draft.clinicianChoice !== "any"
        ? clinicianById(draft.clinicianChoice)
        : undefined

  return (
    <div className="divide-y divide-line">
      <Row onEdit={onEdit} step={0} label="Treatment">
        {t ? (
          <span className="flex flex-wrap items-baseline gap-x-2">
            {t.name}
            <span className="text-sm font-medium text-ink-muted">
              {t.durationMin} min · {formatPrice(t)}
            </span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 font-medium text-ink-muted"><Stethoscope className="size-4" /> Not chosen yet</span>
        )}
      </Row>
      <Row onEdit={onEdit} step={1} label="Clinician">
        {c ? (
          <span className="flex items-center gap-2.5">
            <InitialsAvatar clinician={c} size="sm" />
            {c.name}
          </span>
        ) : draft.clinicianChoice === "any" ? (
          "First available"
        ) : (
          <span className="font-medium text-ink-muted">Not chosen yet</span>
        )}
      </Row>
      <Row onEdit={onEdit} step={2} label="Date & time">
        {draft.date && draft.slot ? (
          <span className="flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-teal-700" />{labelDayLong(draft.date)}</span>
            <span className="inline-flex items-center gap-2 nb-tnum"><Clock className="size-4 text-teal-700" />{label12h(draft.slot.start)} – {label12h(draft.slot.end)} <span className="text-xs font-medium text-ink-muted">UK time</span></span>
          </span>
        ) : (
          <span className="font-medium text-ink-muted">Not chosen yet</span>
        )}
      </Row>
    </div>
  )
}
