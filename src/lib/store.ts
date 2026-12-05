"use client"

import { useSyncExternalStore } from "react"
import type { AvailabilityRules, Booking, ReminderTemplates } from "@/lib/types"
import { defaultRules } from "@/lib/availability"
import { defaultTemplates } from "@/lib/templates"
import { seedBookings, makeRef, makeToken, mulberry32, fictionalPerson } from "@/lib/seed"
import { clinicNow, daysBetween } from "@/lib/time"

/**
 * Demo persistence: everything lives in this browser (localStorage) so the live
 * demo works with zero setup. Writes are broadcast to other tabs, so a booking
 * made in one tab fades its slot out in another and appears in /admin at once.
 */

const KEY = {
  bookings: "nb:v1:bookings",
  rules: "nb:v1:rules",
  templates: "nb:v1:templates",
  seededFor: "nb:v1:seeded-for",
} as const

export interface StoreState {
  bookings: Booking[]
  rules: AvailabilityRules
  templates: ReminderTemplates
}

let state: StoreState | null = null
const listeners = new Set<() => void>()
let channel: BroadcastChannel | null = null

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

function load(): StoreState {
  const rules = { ...defaultRules, ...read<Partial<AvailabilityRules>>(KEY.rules, {}) }
  const templates = { ...defaultTemplates, ...read<Partial<ReminderTemplates>>(KEY.templates, {}) }
  let bookings = read<Booking[]>(KEY.bookings, [])
  const today = clinicNow().date
  const seededFor = read<string | null>(KEY.seededFor, null)
  // Re-seed when there's no data or the sample data is more than 3 days old.
  // Bookings the visitor made are always kept.
  if (!seededFor || Math.abs(daysBetween(seededFor, today)) > 3 || bookings.length === 0) {
    const mine = bookings.filter((b) => !b.seeded)
    const seeded = seedBookings(rules, today).filter(
      (s) => !mine.some((m) => m.date === s.date && m.clinicianId === s.clinicianId && m.start === s.start),
    )
    bookings = [...seeded, ...mine]
    write(KEY.bookings, bookings)
    write(KEY.seededFor, today)
  }
  return { bookings, rules, templates }
}

function emit() {
  for (const l of listeners) l()
}

function ensure(): StoreState {
  if (!state) state = load()
  return state
}

function commit(next: StoreState, keys: (keyof StoreState)[]) {
  state = next
  for (const k of keys) write(KEY[k], next[k])
  channel?.postMessage({ type: "sync" })
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) {
    window.addEventListener("storage", onExternal)
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel("northbridge-demo")
      channel.onmessage = onExternal
    }
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.removeEventListener("storage", onExternal)
      channel?.close()
      channel = null
    }
  }
}

function onExternal() {
  state = load()
  emit()
}

/** Returns null during server render and the first client render (show a skeleton). */
export function useStore(): StoreState | null {
  return useSyncExternalStore(subscribe, ensure, () => null)
}

export const actions = {
  createBooking(input: Omit<Booking, "id" | "ref" | "token" | "createdAt" | "status" | "source"> & { source?: Booking["source"] }) {
    const s = ensure()
    const rand = mulberry32((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0)
    const booking: Booking = {
      ...input,
      id: crypto.randomUUID(),
      ref: makeRef(rand),
      token: makeToken(rand),
      createdAt: new Date().toISOString(),
      status: "confirmed",
      source: input.source ?? "online",
    }
    commit({ ...s, bookings: [...s.bookings, booking] }, ["bookings"])
    return booking
  },
  updateBooking(id: string, patch: Partial<Booking>) {
    const s = ensure()
    commit({ ...s, bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)) }, ["bookings"])
  },
  /** A booking made elsewhere (phone, another patient). Used by the live demo. */
  addPhoneBooking(slot: { date: string; start: string; end: string; clinicianId: string; treatmentSlug: string }) {
    const s = ensure()
    const rand = mulberry32((Date.now() * 7919) >>> 0)
    const booking: Booking = {
      ...slot,
      ...fictionalPerson(rand),
      id: crypto.randomUUID(),
      ref: makeRef(rand),
      token: makeToken(rand),
      newPatient: false,
      notes: "",
      reminder: "sms",
      status: "confirmed",
      source: "phone",
      createdAt: new Date().toISOString(),
      seeded: true,
    }
    commit({ ...s, bookings: [...s.bookings, booking] }, ["bookings"])
  },
  setRules(rules: AvailabilityRules) {
    commit({ ...ensure(), rules }, ["rules"])
  },
  setTemplates(templates: ReminderTemplates) {
    commit({ ...ensure(), templates }, ["templates"])
  },
  resetDemo() {
    try {
      for (const k of Object.values(KEY)) window.localStorage.removeItem(k)
    } catch {
      /* ignore */
    }
    state = load()
    channel?.postMessage({ type: "sync" })
    emit()
  },
}

/** Clinic-local "now", refreshed every 30s. Null on the server. */
let nowCache: { date: string; minutes: number } | null = null
const nowListeners = new Set<() => void>()
let nowTimer: ReturnType<typeof setInterval> | null = null
function subscribeNow(l: () => void) {
  nowListeners.add(l)
  if (!nowTimer) {
    nowTimer = setInterval(() => {
      nowCache = clinicNow()
      for (const x of nowListeners) x()
    }, 30_000)
  }
  return () => {
    nowListeners.delete(l)
    if (nowListeners.size === 0 && nowTimer) {
      clearInterval(nowTimer)
      nowTimer = null
    }
  }
}
function getNow() {
  if (!nowCache) nowCache = clinicNow()
  return nowCache
}
export function useClinicNow() {
  return useSyncExternalStore(subscribeNow, getNow, () => null)
}

export const findBooking = (s: StoreState, ref: string) => s.bookings.find((b) => b.ref === ref)

export { makeRef, makeToken }
