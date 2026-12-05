"use client"

import { Check } from "lucide-react"
import { cn } from "cn"
import { treatments, categoryLabels, formatPrice } from "@/lib/data/treatments"
import type { TreatmentCategory } from "@/lib/types"
import { TreatmentIcon } from "./treatment-icon"

const order: TreatmentCategory[] = ["checkups", "urgent", "restorative", "cosmetic"]

export function StepTreatment({ value, onSelect }: { value?: string; onSelect: (slug: string) => void }) {
  return (
    <div>
      <h2 className="text-xl font-bold tracking-tight text-ink md:text-2xl">What do you need?</h2>
      <p className="mt-1 text-[0.9375rem] text-ink-muted">Prices are fixed for the appointment. You pay at the clinic.</p>
      <div className="mt-5 space-y-6" role="radiogroup" aria-label="Treatment">
        {order.map((cat) => {
          const items = treatments.filter((t) => t.category === cat)
          return (
            <section key={cat} aria-label={categoryLabels[cat]}>
              <h3 className="mb-2 text-xs font-bold tracking-[0.12em] text-teal-700 uppercase">{categoryLabels[cat]}</h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {items.map((t) => {
                  const selected = value === t.slug
                  return (
                    <li key={t.slug}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        data-testid={`treatment-${t.slug}`}
                        onClick={() => onSelect(t.slug)}
                        className={cn(
                          "group flex w-full items-center gap-3.5 rounded-[var(--radius)] border bg-white p-3.5 text-left transition-[border-color,box-shadow,background-color] duration-[var(--nb-dur-fast)]",
                          selected
                            ? "border-teal-800 bg-mint-50 shadow-[0_0_0_1px_var(--nb-teal-800)]"
                            : "border-line hover:border-teal-400 hover:shadow-nb-sm",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-11 shrink-0 place-items-center rounded-xl transition-colors",
                            selected ? "bg-teal-800 text-white" : "bg-mint-100 text-teal-800 group-hover:bg-mint-200",
                          )}
                        >
                          <TreatmentIcon slug={t.slug} className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-ink">{t.name}</span>
                          <span className="mt-0.5 block text-sm text-ink-muted">
                            {t.durationMin} min · <span className="font-semibold text-teal-800">{formatPrice(t)}</span>
                          </span>
                        </span>
                        <span
                          className={cn(
                            "grid size-6 shrink-0 place-items-center rounded-full border transition-colors",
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
            </section>
          )
        })}
      </div>
    </div>
  )
}
