import type { Metadata } from "next"
import { AdminPageHeader } from "@/components/admin/page-header"
import { ReminderEditor } from "@/components/admin/reminder-editor"

export const metadata: Metadata = { title: "Reminders" }

export default function AdminRemindersPage() {
  return (
    <>
      <AdminPageHeader title="Reminders" lead="What patients receive, and when. The preview uses a real upcoming booking." />
      <ReminderEditor />
    </>
  )
}
