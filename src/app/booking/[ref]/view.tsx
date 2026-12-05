"use client"

import { BookingLookup } from "@/components/manage/booking-lookup"
import { Confirmation } from "@/components/manage/confirmation"

export function ConfirmationView() {
  return <BookingLookup>{(b, store) => <Confirmation booking={b} store={store} />}</BookingLookup>
}
