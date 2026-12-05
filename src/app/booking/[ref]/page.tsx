import type { Metadata } from "next"
import { Suspense } from "react"
import { PageShell } from "@/components/site/page-shell"
import { LookupSkeleton } from "@/components/manage/booking-lookup"
import { ConfirmationView } from "./view"

export const metadata: Metadata = { title: "Booking confirmed" }

export default function BookingConfirmedPage() {
  return (
    <PageShell>
      <div className="bg-mint-100">
        <div className="nb-container py-10 md:py-16">
          <Suspense fallback={<LookupSkeleton />}>
            <ConfirmationView />
          </Suspense>
        </div>
      </div>
    </PageShell>
  )
}
