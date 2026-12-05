import { PlugZap } from "lucide-react"

/**
 * Google reviews widget in its not-connected state. The product never shows
 * invented reviews; a clinic connects its Google Business Profile to fill it.
 */
export function ReviewsWidget() {
  return (
    <div className="rounded-[var(--radius)] border border-dashed border-input bg-white p-6 md:p-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mint-100 text-teal-800" aria-hidden="true">
            <PlugZap className="size-6" />
          </span>
          <div>
            <p className="text-xs font-bold tracking-[0.12em] text-ink-muted uppercase">Google reviews</p>
            <h3 className="mt-1 text-lg font-bold text-ink">Not connected yet</h3>
            <p className="mt-1 max-w-xl text-[0.9375rem] text-ink-muted">
              When the clinic connects its Google Business Profile, its latest public reviews appear here automatically, word for word.
            </p>
          </div>
        </div>
        <span className="inline-flex h-11 items-center justify-center self-start rounded-[var(--nb-radius-sm)] bg-mint-50 px-4 text-sm font-semibold text-ink-muted md:self-auto">
          Connect in admin
        </span>
      </div>
    </div>
  )
}
