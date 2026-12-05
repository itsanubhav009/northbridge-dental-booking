"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "cn"
import { useClinicNow, useStore } from "@/lib/store"
import type { Booking, TreatmentCategory } from "@/lib/types"
import { clinicians, clinicianById } from "@/lib/data/clinicians"
import { treatmentBySlug } from "@/lib/data/treatments"
import { worksOn } from "@/lib/availability"
import { addDays, label12h, labelDayLong, labelDayNum, labelDayShort, labelWeekdayShort, startOfWeek, toMin, weekdayOf } from "@/lib/time"
import { InitialsAvatar } from "@/components/site/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { BookingDialog } from "./booking-dialog"
import { StatusBadge } from "./status-badge"

const ROW = 15 // px per 15 minutes in week view
const DAY_ROW = 22 // px per 15 minutes in day view
const GRID_START = 8 * 60
const GRID_END = 18 * 60 + 30

const catStyle: Record<TreatmentCategory, string> = {
  checkups: "border-l-teal-800 bg-mint-100 text-teal-900",
  urgent: "border-l-coral-500 bg-coral-100 text-[#7a2812]",
  restorative: "border-l-ink bg-[#e6ecec] text-ink",
  cosmetic: "border-l-teal-400 bg-[#e3f3f1] text-teal-900",
}

export function CalendarView() {
  const store = useStore()
  const now = useClinicNow()
  const [view, setView] = useState<"day" | "week">("day")
  const [cursor, setCursor] = useState<string | null>(null)
  const [open, setOpen] = useState<Booking | null>(null)

  const date = cursor ?? now?.date ?? null
  const live = useMemo(() => store?.bookings.filter((b) => b.status !== "cancelled") ?? [], [store])

  if (!store || !now || !date) {
    return <Skeleton className="mt-5 h-[640px] w-full rounded-2xl" />
  }

  const weekStart = startOfWeek(date)
  const days = view === "day" ? [date] : Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const inRange = live.filter((b) => days.includes(b.date))
  const todayBookings = live.filter((b) => b.date === date)
  const step = view === "day" ? 1 : 7
  const hours = Array.from({ length: (GRID_END - GRID_START) / 60 + 1 }, (_, i) => GRID_START + i * 60)
  const fresh = store.bookings.filter((b) => !b.seeded).length

  return (
    <div className="pt-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-lg font-bold text-ink" aria-live="polite">
          {view === "day" ? labelDayLong(date) : `Week of ${labelDayShort(weekStart)}`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as "day" | "week")} variant="outline" className="rounded-xl bg-white" aria-label="Calendar view">
            <ToggleGroupItem value="day" className="h-11 px-4 font-semibold data-[state=on]:bg-teal-800 data-[state=on]:text-white">Day</ToggleGroupItem>
            <ToggleGroupItem value="week" className="h-11 px-4 font-semibold data-[state=on]:bg-teal-800 data-[state=on]:text-white">Week</ToggleGroupItem>
          </ToggleGroup>
          <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-0.5">
            <Button variant="ghost" size="icon-sm" aria-label={view === "day" ? "Previous day" : "Previous week"} onClick={() => setCursor(addDays(date, -step))}><ChevronLeft /></Button>
            <Button variant="ghost" size="sm" onClick={() => setCursor(now.date)}>Today</Button>
            <Button variant="ghost" size="icon-sm" aria-label={view === "day" ? "Next day" : "Next week"} onClick={() => setCursor(addDays(date, step))}><ChevronRight /></Button>
          </div>
        </div>
      </div>

      {/* Day summary */}
      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: view === "day" ? "Appointments" : "This week", value: view === "day" ? todayBookings.length : inRange.length },
          { label: "Booked online", value: (view === "day" ? todayBookings : inRange).filter((b) => b.source === "online").length },
          { label: "New patients", value: (view === "day" ? todayBookings : inRange).filter((b) => b.newPatient).length },
          { label: "Made on the site", value: fresh, hint: "this browser" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-white p-4">
            <dt className="text-sm text-ink-muted">{s.label}{s.hint && <span className="text-xs"> · {s.hint}</span>}</dt>
            <dd className="mt-1 text-2xl font-extrabold text-ink nb-tnum">{s.value}</dd>
          </div>
        ))}
      </dl>

      {/* Mobile agenda */}
      <div className="mt-6 space-y-6 md:hidden">
        {days.map((d) => {
          const list = live.filter((b) => b.date === d).sort((a, b) => a.start.localeCompare(b.start))
          return (
            <section key={d} aria-label={labelDayLong(d)}>
              {view === "week" && <h2 className="mb-2 font-bold text-ink">{labelDayLong(d)}</h2>}
              {list.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-input bg-white p-5 text-center text-ink-muted">
                  {store.rules.hours[weekdayOf(d)].open ? "No appointments yet." : "Clinic closed."}
                </p>
              ) : (
                <ul className="space-y-2">
                  {list.map((b) => <AgendaItem key={b.id} b={b} onOpen={setOpen} />)}
                </ul>
              )}
            </section>
          )
        })}
      </div>

      {/* Desktop grid */}
      <div className="mt-6 hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
        {view === "day" ? (
          <DayGrid date={date} bookings={todayBookings} now={now} hours={hours} onOpen={setOpen} rules={store.rules} />
        ) : (
          <WeekGrid days={days} bookings={inRange} now={now} hours={hours} onOpen={setOpen} onDay={(d) => { setCursor(d); setView("day") }} />
        )}
      </div>

      <BookingDialog booking={open} onOpenChange={(o) => !o && setOpen(null)} />
    </div>
  )
}

function AgendaItem({ b, onOpen }: { b: Booking; onOpen: (b: Booking) => void }) {
  const t = treatmentBySlug(b.treatmentSlug)
  const c = clinicianById(b.clinicianId)
  return (
    <li>
      <button type="button" onClick={() => onOpen(b)} className={cn("flex w-full items-center gap-3 rounded-2xl border border-l-4 border-line p-3 text-left", t && catStyle[t.category])}>
        <span className="w-16 shrink-0 text-sm font-bold nb-tnum">{label12h(b.start)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{b.firstName} {b.lastName}</span>
          <span className="block truncate text-sm opacity-80">{t?.name}</span>
        </span>
        {c && <InitialsAvatar clinician={c} size="sm" />}
      </button>
    </li>
  )
}

function NowLine({ now, row }: { now: { minutes: number }; row: number }) {
  if (now.minutes < GRID_START || now.minutes > GRID_END) return null
  return (
    <div className="pointer-events-none absolute inset-x-0 z-20" style={{ top: ((now.minutes - GRID_START) / 15) * row }} aria-hidden="true">
      <div className="relative h-0.5 bg-coral-500"><span className="absolute -top-1 -left-1 size-2.5 rounded-full bg-coral-500" /></div>
    </div>
  )
}

function DayGrid({
  date,
  bookings,
  now,
  hours,
  onOpen,
  rules,
}: {
  date: string
  bookings: Booking[]
  now: { date: string; minutes: number }
  hours: number[]
  onOpen: (b: Booking) => void
  rules: NonNullable<ReturnType<typeof useStore>>["rules"]
}) {
  const height = ((GRID_END - GRID_START) / 15) * DAY_ROW
  const wd = weekdayOf(date)
  const dayHours = rules.hours[wd]
  const breaks = rules.breaks.filter((b) => b.days.includes(wd))
  return (
    <div>
      <div className="grid grid-cols-[4rem_repeat(4,minmax(0,1fr))] border-b border-line">
        <div />
        {clinicians.map((c) => {
          const working = worksOn(rules, c.id, date)
          return (
            <div key={c.id} className="flex items-center gap-2.5 border-l border-line px-3 py-3">
              <InitialsAvatar clinician={c} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{c.name}</p>
                <p className="truncate text-xs text-ink-muted">{working ? c.role : "Not in today"}</p>
              </div>
            </div>
          )
        })}
      </div>
      <div className="relative grid grid-cols-[4rem_repeat(4,minmax(0,1fr))]" style={{ height }}>
        <div className="relative">
          {hours.map((h) => (
            <span key={h} className="absolute right-2 -translate-y-1/2 text-xs font-medium text-ink-muted nb-tnum" style={{ top: ((h - GRID_START) / 15) * DAY_ROW }}>
              {label12h(`${String(h / 60).padStart(2, "0")}:00`)}
            </span>
          ))}
        </div>
        {clinicians.map((c) => {
          const working = worksOn(rules, c.id, date)
          return (
            <div key={c.id} className={cn("relative border-l border-line", !working && "bg-[repeating-linear-gradient(135deg,#f4faf8_0_8px,#ffffff_8px_16px)]")}>
              {hours.map((h) => (
                <div key={h} className="absolute inset-x-0 border-t border-line/70" style={{ top: ((h - GRID_START) / 15) * DAY_ROW }} />
              ))}
              {dayHours.open && working && (
                <>
                  <div className="absolute inset-x-0 top-0 bg-mint-50" style={{ height: ((toMin(dayHours.start) - GRID_START) / 15) * DAY_ROW }} />
                  <div className="absolute inset-x-0 bottom-0 bg-mint-50" style={{ top: ((toMin(dayHours.end) - GRID_START) / 15) * DAY_ROW }} />
                  {breaks.map((br) => (
                    <div key={br.id} className="absolute inset-x-0 flex items-center justify-center bg-mint-50 text-[0.6875rem] font-semibold text-ink-muted" style={{ top: ((toMin(br.start) - GRID_START) / 15) * DAY_ROW, height: ((toMin(br.end) - toMin(br.start)) / 15) * DAY_ROW }}>
                      {br.label}
                    </div>
                  ))}
                </>
              )}
              {bookings.filter((b) => b.clinicianId === c.id).map((b) => {
                const t = treatmentBySlug(b.treatmentSlug)
                const top = ((toMin(b.start) - GRID_START) / 15) * DAY_ROW
                const h = ((toMin(b.end) - toMin(b.start)) / 15) * DAY_ROW - 3
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onOpen(b)}
                    data-testid="calendar-event"
                    className={cn(
                      "absolute inset-x-1.5 z-10 overflow-hidden rounded-lg border-l-[3px] px-2 py-1 text-left text-xs shadow-nb-xs transition-shadow hover:shadow-nb-md",
                      t && catStyle[t.category],
                      !b.seeded && "ring-2 ring-coral-500",
                    )}
                    style={{ top: top + 1, height: h }}
                  >
                    <span className="block truncate font-bold">{b.firstName} {b.lastName}</span>
                    {h > 34 && <span className="block truncate opacity-80">{label12h(b.start)} · {t?.name}</span>}
                    {b.status !== "confirmed" && h > 50 && <StatusBadge status={b.status} className="mt-1" />}
                  </button>
                )
              })}
            </div>
          )
        })}
        {date === now.date && <div className="pointer-events-none absolute inset-y-0 right-0 left-16"><NowLine now={now} row={DAY_ROW} /></div>}
      </div>
    </div>
  )
}

function WeekGrid({
  days,
  bookings,
  now,
  hours,
  onOpen,
  onDay,
}: {
  days: string[]
  bookings: Booking[]
  now: { date: string; minutes: number }
  hours: number[]
  onOpen: (b: Booking) => void
  onDay: (d: string) => void
}) {
  const height = ((GRID_END - GRID_START) / 15) * ROW
  return (
    <div>
      <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b border-line">
        <div />
        {days.map((d) => (
          <button key={d} type="button" onClick={() => onDay(d)} className={cn("flex min-h-14 flex-col items-center justify-center border-l border-line py-2 hover:bg-mint-50", d === now.date && "bg-mint-50")}>
            <span className="text-xs font-semibold text-ink-muted">{labelWeekdayShort(d)}</span>
            <span className={cn("mt-0.5 grid size-8 place-items-center rounded-full text-sm font-bold nb-tnum", d === now.date ? "bg-teal-800 text-white" : "text-ink")}>{labelDayNum(d)}</span>
          </button>
        ))}
      </div>
      <div className="relative grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]" style={{ height }}>
        <div className="relative">
          {hours.map((h) => (
            <span key={h} className="absolute right-2 -translate-y-1/2 text-[0.6875rem] font-medium text-ink-muted nb-tnum" style={{ top: ((h - GRID_START) / 15) * ROW }}>
              {label12h(`${String(h / 60).padStart(2, "0")}:00`)}
            </span>
          ))}
        </div>
        {days.map((d) => (
          <div key={d} className="relative border-l border-line">
            {hours.map((h) => (
              <div key={h} className="absolute inset-x-0 border-t border-line/70" style={{ top: ((h - GRID_START) / 15) * ROW }} />
            ))}
            {bookings.filter((b) => b.date === d).map((b) => {
              const lane = clinicians.findIndex((c) => c.id === b.clinicianId)
              const t = treatmentBySlug(b.treatmentSlug)
              const top = ((toMin(b.start) - GRID_START) / 15) * ROW
              const h = ((toMin(b.end) - toMin(b.start)) / 15) * ROW - 2
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onOpen(b)}
                  title={`${label12h(b.start)} ${b.firstName} ${b.lastName} · ${t?.name}`}
                  aria-label={`${label12h(b.start)}, ${b.firstName} ${b.lastName}, ${t?.name}`}
                  className={cn("absolute z-10 overflow-hidden rounded-md border-l-[3px] px-1 text-left text-[0.625rem] leading-tight font-semibold hover:z-20 hover:shadow-nb-md", t && catStyle[t.category], !b.seeded && "ring-2 ring-coral-500")}
                  style={{ top: top + 1, height: h, left: `calc(${lane * 25}% + 2px)`, width: "calc(25% - 4px)" }}
                >
                  <span className="block truncate pt-0.5">{clinicianById(b.clinicianId)?.initials}</span>
                </button>
              )
            })}
            {d === now.date && <NowLine now={now} row={ROW} />}
          </div>
        ))}
      </div>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-4 py-3 text-xs text-ink-muted">
        Columns split by clinician:
        {clinicians.map((c) => <span key={c.id} className="inline-flex items-center gap-1.5"><InitialsAvatar clinician={c} size="sm" className="size-5 text-[0.5rem]" />{c.name}</span>)}
        <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded ring-2 ring-coral-500" />Booked on the site</span>
      </p>
    </div>
  )
}
