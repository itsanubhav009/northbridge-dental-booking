"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { CalendarDays } from "lucide-react"
import { cn } from "cn"
import type { Slot } from "@/lib/types"
import type { StoreState } from "@/lib/store"
import { groupSlots, freeCount, worksOn } from "@/lib/availability"
import { addDays, weekdayOf, label12h, labelDayLong, labelDayNum, labelWeekdayShort, labelRelative, parseDay, formatDay } from "@/lib/time"
import { treatmentBySlug } from "@/lib/data/treatments"
import { daySlots, eligibleClinicians } from "./flow-state"
import { useLiveDemo } from "./use-live-demo"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Skeleton } from "@/components/ui/skeleton"

export function StepSlot({
  store,
  now,
  treatmentSlug,
  clinicianChoice,
  date,
  selected,
  onDate,
  onSelect,
  ignoreBookingId,
  live = true,
}: {
  store: StoreState
  now: { date: string; minutes: number }
  treatmentSlug: string
  clinicianChoice?: string
  date?: string
  selected?: Slot
  onDate: (d: string) => void
  onSelect: (s: Slot) => void
  ignoreBookingId?: string
  live?: boolean
}) {
  const t = treatmentBySlug(treatmentSlug)
  const reduce = useReducedMotion()
  const windowDays = store.rules.windowDays

  const days = useMemo(() => {
    return Array.from({ length: windowDays }, (_, i) => {
      const d = addDays(now.date, i)
      const slots = daySlots(store, now, treatmentSlug, clinicianChoice, d, ignoreBookingId)
      const clinicOpen = store.rules.hours[weekdayOf(d)].open
      const staffIn = eligibleClinicians(treatmentSlug, clinicianChoice).some((id) => worksOn(store.rules, id, d))
      const status = !clinicOpen ? "Closed" : !staffIn ? "Off" : slots.length === 0 ? "None left" : null
      return { date: d, total: slots.length, free: freeCount(slots), status }
    })
  }, [store, now, treatmentSlug, clinicianChoice, windowDays, ignoreBookingId])

  // Default to the first day with something free.
  useEffect(() => {
    if (!date) {
      const first = days.find((d) => d.free > 0)
      if (first) onDate(first.date)
    }
  }, [date, days, onDate])

  const active = date ?? days.find((d) => d.free > 0)?.date
  const slots = useMemo(
    () => (active ? daySlots(store, now, treatmentSlug, clinicianChoice, active, ignoreBookingId) : []),
    [store, now, treatmentSlug, clinicianChoice, active, ignoreBookingId],
  )

  useLiveDemo({ enabled: live, date: active, treatmentSlug, slots, selectedStart: selected?.start })

  // Announce slots that disappear while the visitor is looking.
  const [announcement, setAnnouncement] = useState("")
  const prev = useRef<Map<string, boolean>>(new Map())
  useEffect(() => {
    const before = prev.current
    const gone = slots.filter((s) => s.taken && before.get(s.start) === false)
    if (gone.length) setAnnouncement(`${gone.map((s) => label12h(s.start)).join(", ")} just got booked.`)
    prev.current = new Map(slots.map((s) => [s.start, s.taken]))
  }, [slots])

  // Keep the selected date chip in view.
  const stripRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    stripRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" })
  }, [active, reduce])

  const groups = groupSlots(slots)
  const selectedTaken = selected && slots.find((s) => s.start === selected.start)?.taken

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink md:text-2xl">Pick a time</h2>
          <p className="mt-1 text-[0.9375rem] text-ink-muted">
            {t?.name} · {t?.durationMin} min · times in UK time
          </p>
        </div>
        <span className="mt-1 inline-flex shrink-0 items-center gap-2 rounded-full bg-mint-100 px-2.5 py-1 text-xs font-semibold text-teal-900">
          <span className="size-2 animate-nb-pulse rounded-full bg-success" aria-hidden="true" />
          Live
        </span>
      </div>

      {/* Date strip */}
      <div className="mt-5 flex items-center gap-2">
        <div
          ref={stripRef}
          className="-mx-1 flex flex-1 snap-x gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]"
          role="group"
          aria-label="Choose a date"
        >
          {days.slice(0, 14).map((d) => {
            const isActive = d.date === active
            const disabled = d.free === 0
            return (
              <button
                key={d.date}
                type="button"
                aria-pressed={isActive}
                disabled={disabled}
                onClick={() => onDate(d.date)}
                data-testid={`day-${d.date}`}
                aria-label={`${labelDayLong(d.date)}, ${d.status === "Closed" ? "clinic closed" : d.status === "Off" ? "not working" : d.status ? "no times left" : d.free === 0 ? "fully booked" : `${d.free} ${d.free === 1 ? "time" : "times"} free`}`}
                className={cn(
                  "flex w-[4.25rem] shrink-0 snap-start flex-col items-center rounded-2xl border px-1 pt-2 pb-2.5 transition-[background-color,border-color,color] duration-[var(--nb-dur-fast)]",
                  isActive
                    ? "border-teal-800 bg-teal-800 text-white shadow-nb-md"
                    : disabled
                      ? "border-transparent bg-mint-50 text-ink-muted/60"
                      : "border-line bg-white text-ink hover:border-teal-400",
                )}
              >
                <span className={cn("text-xs font-semibold", isActive ? "text-mint-200" : "text-ink-muted")}>
                  {labelRelative(d.date, now.date) === "Today" ? "Today" : labelWeekdayShort(d.date)}
                </span>
                <span className="mt-0.5 text-xl font-bold nb-tnum">{labelDayNum(d.date)}</span>
                <span
                  className={cn(
                    "mt-1 text-[0.6875rem] font-semibold nb-tnum",
                    isActive ? "text-mint-100" : d.free === 0 ? "" : d.free < 5 ? "text-[#8a2e14]" : "text-teal-700",
                  )}
                >
                  {d.status ?? (d.free === 0 ? "Full" : `${d.free} free`)}
                </span>
              </button>
            )
          })}
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="mb-2 grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-white text-teal-800 hover:border-teal-400"
              aria-label="More dates"
            >
              <CalendarDays className="size-5" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto rounded-2xl p-2 shadow-nb-lg">
            <Calendar
              mode="single"
              selected={active ? parseDay(active) : undefined}
              onSelect={(d) => d && onDate(formatDay(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12))))}
              disabled={(d) => {
                const ymd = formatDay(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12)))
                const info = days.find((x) => x.date === ymd)
                return !info || info.free === 0
              }}
              weekStartsOn={1}
              className="[--cell-size:--spacing(11)]"
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Slots */}
      <div className="mt-4" aria-live="off">
        {active && (
          <p className="mb-3 text-sm font-semibold text-ink">
            {labelDayLong(active)}
            <span className="ml-2 font-medium text-ink-muted nb-tnum">{freeCount(slots)} of {slots.length} free</span>
          </p>
        )}
        {groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-input bg-mint-50 p-6 text-center">
            <p className="font-semibold text-ink">No times on this day</p>
            <p className="mt-1 text-sm text-ink-muted">Pick another date above, or choose &ldquo;First available&rdquo; for more options.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {groups.map((g) => (
              <div key={g.label}>
                <h3 className="mb-2 text-xs font-bold tracking-[0.12em] text-ink-muted uppercase">{g.label}</h3>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
                  {g.slots.map((s) => {
                    const isSel = selected?.start === s.start && !s.taken
                    return (
                      <motion.button
                        key={s.start}
                        type="button"
                        disabled={s.taken}
                        aria-pressed={isSel}
                        data-testid={`slot-${s.start}`}
                        data-taken={s.taken}
                        onClick={() => onSelect(s)}
                        initial={false}
                        animate={{
                          opacity: s.taken ? 0.42 : 1,
                          scale: s.taken && !reduce ? [1, 0.94, 1] : 1,
                        }}
                        transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                        aria-label={`${label12h(s.start)}${s.taken ? ", taken" : ""}`}
                        className={cn(
                          "relative h-12 rounded-xl border text-[0.9375rem] font-semibold nb-tnum transition-[background-color,border-color,color] duration-[var(--nb-dur-fast)]",
                          s.taken
                            ? "cursor-not-allowed border-transparent bg-mint-50 text-ink-muted line-through decoration-ink-muted/50"
                            : isSel
                              ? "border-coral-500 bg-coral-500 text-ink shadow-[0_6px_16px_-8px_rgb(255_122_89/0.9)]"
                              : "border-line bg-white text-ink hover:border-teal-600 hover:bg-mint-50",
                        )}
                      >
                        {label12h(s.start)}
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
        {selectedTaken && (
          <p role="alert" className="mt-4 rounded-xl bg-coral-100 px-4 py-3 text-sm font-medium text-[#8a2e14]">
            {label12h(selected!.start)} was just booked by someone else. Pick another time.
          </p>
        )}
        <p className="sr-only" aria-live="polite">{announcement}</p>
      </div>
    </div>
  )
}

export function SlotSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <Skeleton className="h-7 w-40 rounded-lg" />
      <div className="flex gap-2">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-20 w-[4.25rem] rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
      </div>
    </div>
  )
}
