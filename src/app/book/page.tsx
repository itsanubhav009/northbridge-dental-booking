import type { Metadata } from "next"
import { Suspense } from "react"
import { PageShell } from "@/components/site/page-shell"
import { BookPageClient } from "./book-client"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Book an appointment",
  description: "Choose a treatment, a clinician and a live time. Takes about a minute.",
}

export default function BookPage() {
  return (
    <PageShell>
      <section className="bg-mint-100 pb-24 md:pb-28">
        <div className="nb-container pt-10 md:pt-14">
          <p className="nb-eyebrow">Book online</p>
          <h1 className="mt-3 text-h1 font-extrabold text-ink">Book an appointment</h1>
          <p className="mt-2 text-lg text-ink-muted">Four steps, about a minute. Nothing to pay now.</p>
        </div>
      </section>
      <div className="nb-container -mt-20 min-h-[100dvh] pb-16 md:-mt-24 md:pb-24">
        <Suspense fallback={<div className="nb-card p-8"><Skeleton className="h-96 w-full rounded-xl" /></div>}>
          <BookPageClient />
        </Suspense>
      </div>
    </PageShell>
  )
}
