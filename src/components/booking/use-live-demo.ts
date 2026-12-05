"use client"

import { useEffect, useRef } from "react"
import type { Slot } from "@/lib/types"
import { actions } from "@/lib/store"

/**
 * Demo only: while the visitor looks at a day, the clinic's other channels
 * (phone, front desk) keep booking. Every ~12s one free slot is taken so the
 * live fade-out is visible without opening a second tab. Real deployments get
 * the same effect from the calendar adapter's webhook. Capped at 3 per visit,
 * never touches the slot the visitor picked, and off with ?live=off.
 */
export function useLiveDemo(opts: {
  enabled: boolean
  date?: string
  treatmentSlug?: string
  slots: Slot[]
  selectedStart?: string
}) {
  const count = useRef(0)
  const latest = useRef(opts)
  useEffect(() => {
    latest.current = opts
  })

  useEffect(() => {
    if (!opts.enabled) return
    if (new URLSearchParams(window.location.search).get("live") === "off") return
    if (navigator.webdriver && !window.location.search.includes("live=on")) return
    let timer: ReturnType<typeof setTimeout>
    const tick = (delay: number) => {
      timer = setTimeout(() => {
        const o = latest.current
        if (count.current >= 3 || !o.date || !o.treatmentSlug || document.hidden) return tick(12_000)
        const free = o.slots.filter((s) => !s.taken && s.start !== o.selectedStart)
        if (free.length > 4) {
          const pick = free[Math.floor(Math.random() * free.length)]
          actions.addPhoneBooking({
            date: o.date,
            start: pick.start,
            end: pick.end,
            clinicianId: pick.clinicianId,
            treatmentSlug: o.treatmentSlug,
          })
          count.current++
        }
        tick(12_000)
      }, delay)
    }
    tick(6_000)
    return () => clearTimeout(timer)
  }, [opts.enabled])
}
