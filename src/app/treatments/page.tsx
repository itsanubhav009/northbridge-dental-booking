import type { Metadata } from "next"
import Link from "next/link"
import { Clock } from "lucide-react"
import { PageShell, PageIntro } from "@/components/site/page-shell"
import { treatments, categoryLabels, formatPrice } from "@/lib/data/treatments"
import { TreatmentIcon } from "@/components/booking/treatment-icon"
import { BookButton } from "@/components/booking/book-button"
import type { TreatmentCategory } from "@/lib/types"

export const metadata: Metadata = {
  title: "Treatments",
  description: "Check-ups, hygiene, emergency care, fillings, whitening, clear aligners and implant consultations in Headingley, Leeds.",
}

const order: TreatmentCategory[] = ["checkups", "urgent", "restorative", "cosmetic"]

export default function TreatmentsPage() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="Treatments"
        title="Book any of these online, right now"
        lead="Each appointment has a fixed length and price. Bigger treatment, like crowns or implants, starts with a consultation and a written quote."
      />
      <div className="nb-container space-y-14 py-14 md:py-20">
        {order.map((cat) => (
          <section key={cat} aria-labelledby={`cat-${cat}`}>
            <h2 id={`cat-${cat}`} className="text-h2 font-extrabold text-ink">{categoryLabels[cat]}</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {treatments.filter((t) => t.category === cat).map((t) => (
                <li key={t.slug} className="nb-card flex flex-col gap-5 p-6 sm:flex-row sm:items-start">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mint-100 text-teal-800" aria-hidden="true">
                    <TreatmentIcon slug={t.slug} className="size-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-lg font-bold text-ink">{t.name}</h3>
                      <span className="font-bold text-teal-800 nb-tnum">{formatPrice(t)}</span>
                    </div>
                    <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-muted">{t.intro}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="mr-auto inline-flex items-center gap-1.5 text-sm text-ink-muted"><Clock className="size-4" aria-hidden="true" />{t.durationMin} minutes</span>
                      <Link href={`/treatments/${t.slug}`} className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-teal-800 hover:bg-mint-50">
                        Details<span className="sr-only"> about {t.name}</span>
                      </Link>
                      <BookButton treatment={t.slug} size="sm">Book<span className="sr-only"> {t.name}</span></BookButton>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  )
}
