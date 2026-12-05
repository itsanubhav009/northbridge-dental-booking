import type { Metadata } from "next"
import { AdminPageHeader } from "@/components/admin/page-header"
import { CalendarView } from "@/components/admin/calendar-view"

export const metadata: Metadata = { title: "Calendar" }

export default function AdminCalendarPage() {
  return (
    <>
      <AdminPageHeader title="Calendar" lead="Every appointment from the website, phone and front desk, by clinician. Click one to update it." />
      <CalendarView />
    </>
  )
}
