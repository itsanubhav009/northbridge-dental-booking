"use client"

import { Check, Zap } from "lucide-react"
import { cn } from "cn"
import { clinicianById } from "@/lib/data/clinicians"
import { treatmentBySlug } from "@/lib/data/treatments"
import { InitialsAvatar } from "@/components/site/avatar"
import type { StoreState } from "@/lib/store"
import { firstFree } from "./flow-state"
import { label12h, labelRelative } from "@/lib/time"

export function StepClinician({
  store,
  now,
  treatmentSlug,
  value,
  onSelect,
}: {
  store: StoreState
  now: { date: string; minutes: number }
  treatmentSlug: string
  value?: string
  onSelect: (id: string) => void
}) {
  const t = treatmentBySlug(treatmentSlug)
  if (!t) return null
  const anyNext = firstFree(store, now, treatmentSlug, "any")
  const options = [
    {
      id: "any",
      title: "First available",
      subtitle: "Fastest. We'll match you with whoever is free.",
      next: anyNext,
    },
    ...t.clinicianIds.map((id) => {
      const c = clinicianById(id)!
      return { id, title: c.name, subtitle: `${c.role} · ${c.focus}`, next: firstFree(store, now, treatmentSlug, id) }
    }),
  ]

  return (
    <div>
      <h2 className="text-xl font-bold tracking-tight text-ink md:text-2xl">Who would you like to see?</h2>
      <p className="mt-1 text-[0.9375rem] text-ink-muted">{t.name} is available with {t.clinicianIds.length === 1 ? "one clinician" : `${t.clinicianIds.length} clinicians`}.</p>
      <ul className="mt-5 grid gap-2" role="radiogroup" aria-label="Clinician">
        {options.map((o) => {
          const selected = value === o.id
          const c = o.id === "any" ? null : clinicianById(o.id)
          return (
            <li key={o.id}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                data-testid={`clinician-${o.id}`}
                onClick={() => onSelect(o.id)}
                className={cn(
                  "flex w-full items-center gap-3.5 rounded-[var(--radius)] border bg-white p-3.5 text-left transition-[border-color,box-shadow] duration-[var(--nb-dur-fast)]",
                  selected ? "border-teal-800 bg-mint-50 shadow-[0_0_0_1px_var(--nb-teal-800)]" : "border-line hover:border-teal-400 hover:shadow-nb-sm",
                )}
              >
                {c ? (
                  <InitialsAvatar clinician={c} />
                ) : (
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-coral-100 text-[#8a2e14]" aria-hidden="true">
                    <Zap className="size-5" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{o.title}</span>
                  <span className="mt-0.5 block text-sm text-ink-muted">{o.subtitle}</span>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-mint-100 px-2 py-0.5 text-xs font-semibold text-teal-900">
                    <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                    {o.next ? `Next: ${labelRelative(o.next.date, now.date)}, ${label12h(o.next.slot.start)}` : "No times in the next 4 weeks"}
                  </span>
                </span>
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full border",
                    selected ? "border-teal-800 bg-teal-800 text-white" : "border-input text-transparent",
                  )}
                  aria-hidden="true"
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
