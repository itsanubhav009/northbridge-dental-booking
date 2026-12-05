"use client"

import { useSearchParams } from "next/navigation"
import { BookingFlow } from "@/components/booking/booking-flow"

export function BookPageClient() {
  const params = useSearchParams()
  return <BookingFlow variant="page" initialTreatment={params.get("treatment") ?? undefined} />
}
