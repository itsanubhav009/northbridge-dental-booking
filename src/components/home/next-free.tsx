"use client"

import { useStore, useClinicNow } from "@/lib/store"
import { firstFree } from "@/components/booking/flow-state"
import { clinicianById } from "@/lib/data/clinicians"
import { label12h, labelRelative } from "@/lib/time"
import { InitialsAvatar } from "@/components/site/avatar"
import { BookButton } from "@/components/booking/book-button"

/** "Next free appointment" card in the hero, computed from live availability. */
export function NextFreeCard() {
  const store = useStore()
  const now = useClinicNow()
  const next = store && now ? firstFree(store, now, "new-patient-exam", "any") : null
  const c = next ? clinicianById(next.slot.clinicianId) : null

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white p-3 pr-3.5 shadow-nb-lg">
      {c ? (
        <InitialsAvatar clinician={c} />
      ) : (
        <span className="size-11 shrink-0 animate-pulse rounded-full bg-mint-100" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-ink-muted">
          Next new-patient exam{c ? ` · ${c.name}` : ""}
        </p>
        {next && c && now ? (
          <p className="truncate text-base font-bold text-ink nb-tnum">
            {labelRelative(next.date, now.date)}, {label12h(next.slot.start)}
          </p>
        ) : (
          <span className="block h-6 w-40 animate-pulse rounded bg-mint-100"><span className="sr-only">Loading next free time</span></span>
        )}
      </div>
      <BookButton treatment="new-patient-exam" size="sm" className="hidden px-3 sm:inline-flex">
        Book
      </BookButton>
    </div>
  )
}
