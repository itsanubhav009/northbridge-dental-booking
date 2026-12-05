"use client"

import { cn } from "cn"
import { useClinicNow, useStore } from "@/lib/store"
import { defaultRules } from "@/lib/availability"
import { label12h, toMin, weekdayOf } from "@/lib/time"

/**
 * Open/closed badge. The same element renders on the server (neutral text) and
 * updates in place after hydration, so nothing is swapped and nothing shifts.
 */
export function OpenNow() {
  const now = useClinicNow()
  const store = useStore()
  const rules = store?.rules ?? defaultRules
  const h = now ? rules.hours[weekdayOf(now.date)] : null
  const open = Boolean(now && h && h.open && now.minutes >= toMin(h.start) && now.minutes < toMin(h.end))
  const label = !now || !h ? "Book online any time" : open ? `Open now · until ${label12h(h.end)}` : "Closed now · book online any time"
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-2 rounded-full px-3 text-sm leading-none font-semibold",
        !now ? "bg-mint-100 text-teal-900" : open ? "bg-mint-100 text-teal-900" : "bg-coral-100 text-[#8a2e14]",
      )}
    >
      <span className={cn("size-2 rounded-full", !now ? "bg-teal-600" : open ? "animate-nb-pulse bg-success" : "bg-[#c2410c]")} aria-hidden="true" />
      {label}
    </span>
  )
}
