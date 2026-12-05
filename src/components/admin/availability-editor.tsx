"use client"

import { useEffect, useMemo, useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"
import { actions, useClinicNow, useStore } from "@/lib/store"
import type { AvailabilityRules, Weekday } from "@/lib/types"
import { WEEKDAYS, slotsForDay } from "@/lib/availability"
import { clinicians } from "@/lib/data/clinicians"
import { treatments, treatmentBySlug } from "@/lib/data/treatments"
import { addDays, label12h, labelRelative, toHHMM, toMin } from "@/lib/time"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { InitialsAvatar } from "@/components/site/avatar"

const TIMES = Array.from({ length: (21 - 6) * 4 + 1 }, (_, i) => toHHMM(6 * 60 + i * 15))

function TimeSelect({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 rounded-xl border border-input bg-white px-3 text-[0.9375rem] font-semibold text-ink nb-tnum focus-visible:outline-3 focus-visible:outline-teal-600"
    >
      {TIMES.map((t) => <option key={t} value={t}>{label12h(t)}</option>)}
    </select>
  )
}

function Segmented<T extends number>({ value, options, onChange, label, suffix }: { value: T; options: T[]; onChange: (v: T) => void; label: string; suffix: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(o)}
          className={cn("min-h-10 min-w-14 rounded-lg px-3 text-sm font-semibold nb-tnum", value === o ? "bg-teal-800 text-white" : "text-ink-muted hover:bg-mint-50")}
        >
          {o}{suffix}
        </button>
      ))}
    </div>
  )
}

export function AvailabilityEditor() {
  const store = useStore()
  const now = useClinicNow()
  const [draft, setDraft] = useState<AvailabilityRules | null>(null)
  const [previewSlug, setPreviewSlug] = useState("new-patient-exam")

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start editing from the saved rules once they load
    if (store && !draft) setDraft(store.rules)
  }, [store, draft])

  const dirty = useMemo(() => Boolean(store && draft && JSON.stringify(store.rules) !== JSON.stringify(draft)), [store, draft])

  const problems = useMemo(() => {
    if (!draft) return []
    const p: string[] = []
    for (const d of WEEKDAYS) {
      const h = draft.hours[d.day]
      if (h.open && toMin(h.end) <= toMin(h.start)) p.push(`${d.long}: closing time must be after opening time.`)
    }
    for (const b of draft.breaks) if (toMin(b.end) <= toMin(b.start)) p.push(`Break "${b.label || "Untitled"}": end must be after start.`)
    return p
  }, [draft])

  const preview = useMemo(() => {
    if (!store || !now || !draft) return []
    const t = treatmentBySlug(previewSlug)!
    const out: { date: string; start: string }[] = []
    for (let i = 0; i < draft.windowDays && out.length < 6; i++) {
      const date = addDays(now.date, i)
      for (const s of slotsForDay({ date, durationMin: t.durationMin, clinicianIds: t.clinicianIds, rules: draft, bookings: store.bookings, now })) {
        if (!s.taken) out.push({ date, start: s.start })
        if (out.length >= 6) break
      }
    }
    return out
  }, [store, now, draft, previewSlug])

  if (!store || !now || !draft) return <Skeleton className="mt-6 h-[640px] w-full rounded-2xl" />

  const set = (patch: Partial<AvailabilityRules>) => setDraft({ ...draft, ...patch })
  const setDay = (d: Weekday, patch: Partial<AvailabilityRules["hours"][Weekday]>) => set({ hours: { ...draft.hours, [d]: { ...draft.hours[d], ...patch } } })
  const card = "rounded-2xl border border-line bg-white p-5 md:p-6"

  return (
    <div className="pt-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <section className={card} aria-labelledby="hours-h">
            <h2 id="hours-h" className="text-lg font-bold text-ink">Opening hours</h2>
            <ul className="mt-4 divide-y divide-line">
              {WEEKDAYS.map((d) => {
                const h = draft.hours[d.day]
                return (
                  <li key={d.day} className="flex flex-wrap items-center gap-3 py-3">
                    <label className="flex w-36 items-center gap-3 font-semibold text-ink">
                      <Switch checked={h.open} onCheckedChange={(v) => setDay(d.day, { open: v })} aria-label={`Open on ${d.long}`} />
                      {d.long}
                    </label>
                    {h.open ? (
                      <div className="flex items-center gap-2">
                        <TimeSelect value={h.start} onChange={(v) => setDay(d.day, { start: v })} label={`${d.long} opening time`} />
                        <span className="text-ink-muted">to</span>
                        <TimeSelect value={h.end} onChange={(v) => setDay(d.day, { end: v })} label={`${d.long} closing time`} />
                      </div>
                    ) : (
                      <span className="text-ink-muted">Closed</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>

          <section className={card} aria-labelledby="breaks-h">
            <div className="flex items-center justify-between">
              <h2 id="breaks-h" className="text-lg font-bold text-ink">Breaks</h2>
              <Button variant="outline" size="sm" onClick={() => set({ breaks: [...draft.breaks, { id: crypto.randomUUID(), label: "Team meeting", start: "16:00", end: "16:30", days: [3] }] })}>
                <Plus /> Add break
              </Button>
            </div>
            {draft.breaks.length === 0 ? (
              <p className="mt-4 rounded-xl bg-mint-50 p-4 text-ink-muted">No breaks. Every open minute is bookable.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {draft.breaks.map((b, i) => {
                  const upd = (patch: Partial<typeof b>) => set({ breaks: draft.breaks.map((x, j) => (j === i ? { ...x, ...patch } : x)) })
                  return (
                    <li key={b.id} className="rounded-xl border border-line p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Input value={b.label} onChange={(e) => upd({ label: e.target.value })} aria-label="Break name" className="h-11 w-44 rounded-xl text-base md:text-sm" />
                        <TimeSelect value={b.start} onChange={(v) => upd({ start: v })} label="Break start" />
                        <span className="text-ink-muted">to</span>
                        <TimeSelect value={b.end} onChange={(v) => upd({ end: v })} label="Break end" />
                        <Button variant="ghost" size="icon-sm" className="ml-auto text-destructive" aria-label={`Remove ${b.label}`} onClick={() => set({ breaks: draft.breaks.filter((_, j) => j !== i) })}>
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={`${b.label} days`}>
                        {WEEKDAYS.map((d) => {
                          const on = b.days.includes(d.day)
                          return (
                            <button key={d.day} type="button" aria-pressed={on} onClick={() => upd({ days: on ? b.days.filter((x) => x !== d.day) : [...b.days, d.day] })} className={cn("min-h-10 min-w-12 rounded-lg border px-2 text-sm font-semibold", on ? "border-teal-800 bg-teal-800 text-white" : "border-line text-ink-muted hover:bg-mint-50")}>
                              {d.short}
                            </button>
                          )
                        })}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className={card} aria-labelledby="slots-h">
            <h2 id="slots-h" className="text-lg font-bold text-ink">Slot rules</h2>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-semibold text-ink">Start times every</p>
                <Segmented label="Slot length" value={draft.slotLengthMin} options={[10, 15, 20, 30]} suffix=" min" onChange={(v) => set({ slotLengthMin: v })} />
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-ink">Buffer after each appointment</p>
                <Segmented label="Buffer" value={draft.bufferMin} options={[0, 5, 10, 15]} suffix=" min" onChange={(v) => set({ bufferMin: v })} />
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-ink">Minimum notice</p>
                <Segmented label="Minimum notice in hours" value={draft.minNoticeMin / 60} options={[0, 1, 2, 4, 24]} suffix="h" onChange={(v) => set({ minNoticeMin: v * 60 })} />
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-ink">Book up to</p>
                <Segmented label="Booking window in days" value={draft.windowDays} options={[14, 28, 42, 56]} suffix=" days" onChange={(v) => set({ windowDays: v })} />
              </div>
            </div>
          </section>

          <section className={card} aria-labelledby="team-h">
            <h2 id="team-h" className="text-lg font-bold text-ink">Who works when</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[34rem] text-sm">
                <caption className="sr-only">Clinician working days</caption>
                <thead>
                  <tr>
                    <th scope="col" className="py-2 text-left font-semibold text-ink-muted">Clinician</th>
                    {WEEKDAYS.map((d) => <th key={d.day} scope="col" className="py-2 font-semibold text-ink-muted">{d.short}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {clinicians.map((c) => (
                    <tr key={c.id}>
                      <th scope="row" className="py-2 text-left">
                        <span className="inline-flex items-center gap-2 font-semibold text-ink"><InitialsAvatar clinician={c} size="sm" />{c.name}</span>
                      </th>
                      {WEEKDAYS.map((d) => {
                        const days = draft.clinicianDays[c.id] ?? []
                        const on = days.includes(d.day)
                        return (
                          <td key={d.day} className="py-2 text-center">
                            <button
                              type="button"
                              aria-pressed={on}
                              aria-label={`${c.name} works ${d.long}`}
                              onClick={() => set({ clinicianDays: { ...draft.clinicianDays, [c.id]: on ? days.filter((x) => x !== d.day) : [...days, d.day] } })}
                              className={cn("size-10 rounded-lg border text-xs font-bold", on ? "border-teal-800 bg-teal-800 text-white" : "border-line text-transparent hover:bg-mint-50")}
                            >
                              ✓
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
          <div className={card}>
            <h2 className="font-bold text-ink">Live preview</h2>
            <p className="mt-1 text-sm text-ink-muted">Next times a patient would see with these rules.</p>
            <select aria-label="Preview treatment" value={previewSlug} onChange={(e) => setPreviewSlug(e.target.value)} className="mt-3 h-11 w-full rounded-xl border border-input bg-white px-3 text-[0.9375rem] font-semibold text-ink">
              {treatments.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
            </select>
            {preview.length === 0 ? (
              <p className="mt-3 rounded-xl bg-coral-100 p-3 text-sm font-medium text-[#8a2e14]">No bookable times. Check opening hours and who works when.</p>
            ) : (
              <ul className="mt-3 grid grid-cols-2 gap-2" data-testid="availability-preview">
                {preview.map((p) => (
                  <li key={p.date + p.start} className="rounded-xl bg-mint-50 px-3 py-2 text-sm">
                    <span className="block text-xs text-ink-muted">{labelRelative(p.date, now.date)}</span>
                    <span className="font-bold text-ink nb-tnum">{label12h(p.start)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {problems.length > 0 && (
            <ul role="alert" className="space-y-1 rounded-2xl bg-coral-100 p-4 text-sm font-medium text-[#8a2e14]">
              {problems.map((p) => <li key={p}>{p}</li>)}
            </ul>
          )}
          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={!dirty || problems.length > 0}
              data-testid="save-availability"
              onClick={() => {
                actions.setRules(draft)
                toast.success("Availability saved", { description: "Patients see the new times straight away." })
              }}
            >
              Save changes
            </Button>
            <Button variant="outline" disabled={!dirty} onClick={() => setDraft(store.rules)}>Discard</Button>
          </div>
          {dirty && <p className="text-sm font-medium text-warning">You have unsaved changes.</p>}
        </aside>
      </div>
    </div>
  )
}
