"use client"

import { useMemo, useState } from "react"
import { Download, Search } from "lucide-react"
import { cn } from "cn"
import { useClinicNow, useStore } from "@/lib/store"
import type { Booking, BookingStatus } from "@/lib/types"
import { clinicians, clinicianById } from "@/lib/data/clinicians"
import { treatmentBySlug } from "@/lib/data/treatments"
import { label12h, labelDayShort } from "@/lib/time"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { InitialsAvatar } from "@/components/site/avatar"
import { StatusBadge } from "./status-badge"
import { BookingDialog } from "./booking-dialog"

type Range = "upcoming" | "today" | "past" | "all"

export function BookingsTable() {
  const store = useStore()
  const now = useClinicNow()
  const [q, setQ] = useState("")
  const [range, setRange] = useState<Range>("upcoming")
  const [status, setStatus] = useState<BookingStatus | "any">("any")
  const [who, setWho] = useState("any")
  const [open, setOpen] = useState<Booking | null>(null)

  const rows = useMemo(() => {
    if (!store || !now) return []
    const needle = q.trim().toLowerCase()
    return store.bookings
      .filter((b) => {
        if (range === "upcoming" && (b.date < now.date || b.status === "cancelled")) return false
        if (range === "today" && b.date !== now.date) return false
        if (range === "past" && b.date >= now.date) return false
        if (status !== "any" && b.status !== status) return false
        if (who !== "any" && b.clinicianId !== who) return false
        if (!needle) return true
        return `${b.firstName} ${b.lastName} ${b.email} ${b.phone} ${b.ref} ${treatmentBySlug(b.treatmentSlug)?.name}`.toLowerCase().includes(needle)
      })
      .sort((a, b) => {
        const k = (a.date + a.start).localeCompare(b.date + b.start)
        return range === "past" ? -k : k
      })
  }, [store, now, q, range, status, who])

  if (!store || !now) return <Skeleton className="mt-6 h-[480px] w-full rounded-2xl" />

  const exportCsv = () => {
    const head = ["Ref", "Date", "Start", "End", "Patient", "Email", "Phone", "Treatment", "Clinician", "Status", "Source", "Reminder", "New patient", "Notes"]
    const lines = rows.map((b) =>
      [b.ref, b.date, b.start, b.end, `${b.firstName} ${b.lastName}`, b.email, b.phone, treatmentBySlug(b.treatmentSlug)?.name, clinicianById(b.clinicianId)?.name, b.status, b.source, b.reminder, b.newPatient ? "yes" : "no", b.notes]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(","),
    )
    const blob = new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `northbridge-bookings-${range}.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const ranges: { v: Range; l: string }[] = [
    { v: "upcoming", l: "Upcoming" },
    { v: "today", l: "Today" },
    { v: "past", l: "Past" },
    { v: "all", l: "All" },
  ]

  return (
    <div className="pt-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="font-semibold text-ink nb-tnum" aria-live="polite">{rows.length} {rows.length === 1 ? "booking" : "bookings"}</p>
        <Button variant="outline" onClick={exportCsv} disabled={rows.length === 0}><Download /> Export CSV</Button>
      </div>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1" role="tablist" aria-label="Date range">
          {ranges.map((r) => (
            <button
              key={r.v}
              type="button"
              role="tab"
              aria-selected={range === r.v}
              onClick={() => setRange(r.v)}
              className={cn("min-h-10 shrink-0 rounded-lg px-4 text-sm font-semibold", range === r.v ? "bg-teal-800 text-white" : "text-ink-muted hover:bg-mint-50")}
            >
              {r.l}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone or ref" aria-label="Search bookings" className="h-11 rounded-xl bg-white pl-10 text-base md:text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:flex">
          <Select value={status} onValueChange={(v) => setStatus(v as BookingStatus | "any")}>
            <SelectTrigger className="h-11! w-full rounded-xl bg-white lg:w-40" aria-label="Status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any status</SelectItem>
              {(["confirmed", "arrived", "completed", "no-show", "cancelled"] as const).map((s) => <SelectItem key={s} value={s} className="capitalize">{s.replace("-", " ")}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={who} onValueChange={setWho}>
            <SelectTrigger className="h-11! w-full rounded-xl bg-white lg:w-48" aria-label="Clinician"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="any">All clinicians</SelectItem>
              {clinicians.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-input bg-white p-10 text-center">
          <p className="font-semibold text-ink">No bookings match</p>
          <p className="mt-1 text-ink-muted">Try another range or clear the search.</p>
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <ul className="mt-5 space-y-2 md:hidden">
            {rows.slice(0, 60).map((b) => (
              <li key={b.id}>
                <button type="button" onClick={() => setOpen(b)} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3.5 text-left">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-semibold text-ink">{b.firstName} {b.lastName}{!b.seeded && <span className="rounded bg-coral-100 px-1.5 text-[0.625rem] font-bold text-[#8a2e14] uppercase">New</span>}</p>
                    <p className="truncate text-sm text-ink-muted">{labelDayShort(b.date)}, {label12h(b.start)} · {treatmentBySlug(b.treatmentSlug)?.name}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </button>
              </li>
            ))}
          </ul>
          {/* Desktop table */}
          <div className="mt-5 hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Bookings</caption>
              <thead className="border-b border-line bg-mint-50 text-xs tracking-wide text-ink-muted uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-bold">When</th>
                  <th scope="col" className="px-4 py-3 font-bold">Patient</th>
                  <th scope="col" className="px-4 py-3 font-bold">Treatment</th>
                  <th scope="col" className="px-4 py-3 font-bold">Clinician</th>
                  <th scope="col" className="px-4 py-3 font-bold">Source</th>
                  <th scope="col" className="px-4 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.slice(0, 200).map((b) => {
                  const c = clinicianById(b.clinicianId)
                  return (
                    <tr key={b.id} className={cn("cursor-pointer hover:bg-mint-50", !b.seeded && "bg-coral-100/40")} onClick={() => setOpen(b)} data-testid="booking-row">
                      <td className="px-4 py-3 whitespace-nowrap nb-tnum">
                        <span className="font-semibold text-ink">{labelDayShort(b.date)}</span>
                        <span className="block text-ink-muted">{label12h(b.start)}–{label12h(b.end)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <button type="button" className="text-left font-semibold text-ink hover:underline" onClick={(e) => { e.stopPropagation(); setOpen(b) }}>
                          {b.firstName} {b.lastName}
                        </button>
                        <span className="block text-ink-muted">{b.ref}{b.newPatient ? " · new patient" : ""}</span>
                      </td>
                      <td className="px-4 py-3 text-ink">{treatmentBySlug(b.treatmentSlug)?.name}</td>
                      <td className="px-4 py-3">
                        {c && <span className="inline-flex items-center gap-2"><InitialsAvatar clinician={c} size="sm" /><span className="text-ink">{c.name}</span></span>}
                      </td>
                      <td className="px-4 py-3 text-ink-muted capitalize">{b.source}</td>
                      <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      <BookingDialog booking={open} onOpenChange={(o) => !o && setOpen(null)} />
    </div>
  )
}
