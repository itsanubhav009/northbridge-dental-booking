"use client"

import { ChevronLeft } from "lucide-react"
import { cn } from "cn"
import { STEPS } from "./flow-state"

export function BookingProgress({
  step,
  onBack,
  onClose,
  compact = false,
}: {
  step: number
  onBack?: () => void
  onClose?: React.ReactNode
  compact?: boolean
}) {
  return (
    <div className={cn("bg-white", compact ? "px-4 pt-2 pb-3" : "px-6 pt-5 pb-4")}>
      <div className="flex min-h-11 items-center gap-2">
        {onBack && step > 0 ? (
          <button
            type="button"
            onClick={onBack}
            className="-ml-2 inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-mint-50"
            aria-label={`Back to ${STEPS[step - 1].toLowerCase()}`}
          >
            <ChevronLeft className="size-5" />
          </button>
        ) : null}
        <p className="flex-1 text-sm text-ink-muted" aria-live="polite">
          <span className="font-semibold text-ink">{STEPS[step]}</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          Step {step + 1} of {STEPS.length}
        </p>
        {onClose}
      </div>
      <div
        className="mt-2 grid grid-cols-4 gap-1.5"
        role="progressbar"
        aria-label="Booking progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
      >
        {STEPS.map((label, i) => (
          <span key={label} className="h-1.5 overflow-hidden rounded-full bg-mint-100">
            <span
              className="block h-full origin-left rounded-full bg-teal-800 transition-transform duration-[var(--nb-dur-slow)] ease-nb-out"
              style={{ transform: `scaleX(${i <= step ? 1 : 0})` }}
            />
          </span>
        ))}
      </div>
    </div>
  )
}
