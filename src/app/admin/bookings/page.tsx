import type { Metadata } from "next"
import { AdminPageHeader } from "@/components/admin/page-header"
import { BookingsTable } from "@/components/admin/bookings-table"

export const metadata: Metadata = { title: "Bookings" }

export default function AdminBookingsPage() {
  return (
    <>
      <AdminPageHeader title="Bookings" lead="Search, filter and export every booking. New online bookings are highlighted." />
      <BookingsTable />
    </>
  )
}
