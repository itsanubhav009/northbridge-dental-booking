"use client"

import { BookingLookup } from "@/components/manage/booking-lookup"
import { ManageBooking } from "@/components/manage/manage-booking"

export function ManageView() {
  return <BookingLookup>{(b, store) => <ManageBooking booking={b} store={store} />}</BookingLookup>
}
