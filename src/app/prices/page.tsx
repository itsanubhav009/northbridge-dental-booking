import type { Metadata } from "next"
import { PageShell, PageIntro } from "@/components/site/page-shell"
import { treatments, extraPrices, formatPrice } from "@/lib/data/treatments"
import { BookButton } from "@/components/booking/book-button"

export const metadata: Metadata = {
  title: "Prices",
  description: "Upfront prices for every appointment at Northbridge Dental, Leeds, plus quoted treatment like crowns, root canals and implants.",
}

export default function PricesPage() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="Prices"
        title="Every price, before you book"
        lead="Appointments below have a fixed price. Treatment marked 'from' is confirmed in writing after an examination, before anything starts."
      />
      <div className="nb-container space-y-12 py-14 md:py-20">
        <section aria-labelledby="bookable" className="nb-card overflow-hidden">
          <div className="flex flex-col gap-1 border-b border-line bg-mint-50 px-5 py-5 md:px-7">
            <h2 id="bookable" className="text-xl font-extrabold text-ink">Book online</h2>
            <p className="text-sm text-ink-muted">Fixed price for the appointment. Pay at the clinic by card or phone.</p>
          </div>
          <table className="w-full text-left text-[0.9375rem]">
            <caption className="sr-only">Bookable appointments and prices</caption>
            <thead className="text-xs tracking-[0.1em] text-ink-muted uppercase">
              <tr className="border-b border-line">
                <th scope="col" className="px-5 py-3 font-bold md:px-7">Appointment</th>
                <th scope="col" className="hidden px-5 py-3 font-bold md:table-cell">What&rsquo;s included</th>
                <th scope="col" className="hidden px-5 py-3 font-bold sm:table-cell">Length</th>
                <th scope="col" className="px-5 py-3 text-right font-bold md:px-7">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {treatments.map((t) => (
                <tr key={t.slug} className="align-top">
                  <th scope="row" className="px-5 py-4 md:px-7">
                    <span className="block font-semibold text-ink">{t.name}</span>
                    <span className="mt-2 block md:hidden"><BookButton treatment={t.slug} size="xs" variant="outline">Book</BookButton></span>
                  </th>
                  <td className="hidden px-5 py-4 text-ink-muted md:table-cell">{t.included.join(", ")}</td>
                  <td className="hidden px-5 py-4 text-ink-muted nb-tnum sm:table-cell">{t.durationMin} min</td>
                  <td className="px-5 py-4 text-right md:px-7">
                    <span className="block font-bold text-teal-800 nb-tnum">{formatPrice(t)}</span>
                    <span className="mt-2 hidden md:inline-block"><BookButton treatment={t.slug} size="xs" variant="outline">Book<span className="sr-only"> {t.name}</span></BookButton></span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {extraPrices.map((g) => (
            <section key={g.group} aria-labelledby={`g-${g.group}`} className="nb-card p-6">
              <h2 id={`g-${g.group}`} className="text-lg font-extrabold text-ink">{g.group}</h2>
              <p className="text-sm text-ink-muted">Quoted after an exam</p>
              <dl className="mt-4 divide-y divide-line">
                {g.items.map((i) => (
                  <div key={i.name} className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-[0.9375rem] text-ink">
                      {i.name}
                      {i.note && <span className="block text-xs text-ink-muted">{i.note}</span>}
                    </dt>
                    <dd className="shrink-0 font-bold text-teal-800 nb-tnum">{i.price}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <p className="text-sm text-ink-muted">Prices include VAT where it applies. Last reviewed for this sample site in December 2026.</p>
      </div>
    </PageShell>
  )
}
