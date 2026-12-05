"use client"

import { createContext, useCallback, useContext, useMemo, useState } from "react"
import dynamic from "next/dynamic"

const BookingSheet = dynamic(() => import("./booking-sheet").then((m) => m.BookingSheet), { ssr: false })

interface Ctx {
  openBooking: (treatment?: string) => void
}

const BookingCtx = createContext<Ctx>({ openBooking: () => {} })

/** Hosts the single mobile bottom sheet. Its code loads only on first open. */
export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [treatment, setTreatment] = useState<string | undefined>()
  const [session, setSession] = useState(0)

  const openBooking = useCallback((t?: string) => {
    setTreatment(t)
    setSession((s) => s + 1)
    setMounted(true)
    setOpen(true)
  }, [])

  const value = useMemo(() => ({ openBooking }), [openBooking])

  return (
    <BookingCtx.Provider value={value}>
      {children}
      {mounted && <BookingSheet key={session} open={open} onOpenChange={setOpen} initialTreatment={treatment} />}
    </BookingCtx.Provider>
  )
}

export const useBooking = () => useContext(BookingCtx)
