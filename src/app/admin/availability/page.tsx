import type { Metadata } from "next"
import { AdminPageHeader } from "@/components/admin/page-header"
import { AvailabilityEditor } from "@/components/admin/availability-editor"

export const metadata: Metadata = { title: "Availability" }

export default function AdminAvailabilityPage() {
  return (
    <>
      <AdminPageHeader title="Availability" lead="These rules decide which times patients can book. Changes apply as soon as you save." />
      <AvailabilityEditor />
    </>
  )
}
