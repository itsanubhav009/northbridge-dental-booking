import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Check, ChevronRight, Clock, Minus } from "lucide-react"
import { PageShell } from "@/components/site/page-shell"
import { treatments, treatmentBySlug, formatPrice, categoryLabels } from "@/lib/data/treatments"
import { clinicianById } from "@/lib/data/clinicians"
import { InitialsAvatar } from "@/components/site/avatar"
import { TreatmentIcon } from "@/components/booking/treatment-icon"
import { BookButton } from "@/components/booking/book-button"
import { Faq } from "@/components/home/faq"

export function generateStaticParams() {
  return treatments.map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: PageProps<"/treatments/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const t = treatmentBySlug(slug)
  return t ? { title: t.name, description: `${t.short} ${t.durationMin} minutes, ${formatPrice(t)}.` } : {}
}

export default async function TreatmentPage({ params }: PageProps<"/treatments/[slug]">) {
  const { slug } = await params
  const t = treatmentBySlug(slug)
  if (!t) notFound()
  const team = t.clinicianIds.map((id) => clinicianById(id)!)
  const others = treatments.filter((x) => x.slug !== t.slug && x.category === t.category).slice(0, 2)

  return (
    <PageShell>
      <section className="bg-mint-100">
        <div className="nb-container py-10 md:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
            <ol className="flex flex-wrap items-center gap-1">
              <li><Link href="/" className="hover:text-ink hover:underline">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
              <li><Link href="/treatments" className="hover:text-ink hover:underline">Treatments</Link></li>
              <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
              <li aria-current="page" className="font-semibold text-ink">{t.name}</li>
            </ol>
          </nav>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.1em] text-teal-700 uppercase">
                <TreatmentIcon slug={t.slug} className="size-3.5" />
                {categoryLabels[t.category]}
              </span>
              <h1 className="mt-4 text-display font-extrabold text-ink">{t.name}</h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{t.intro}</p>
            </div>
            <div className="nb-card p-6">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-ink nb-tnum">{formatPrice(t)}</span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted"><Clock className="size-4" aria-hidden="true" />{t.durationMin} min</span>
              </div>
              <p className="mt-2 text-sm text-ink-muted">Paid at the clinic. Nothing to pay now.</p>
              <BookButton treatment={t.slug} size="lg" arrow className="mt-5 w-full">Book {t.name.toLowerCase()}</BookButton>
            </div>
          </div>
        </div>
      </section>

      <div className="nb-container grid gap-12 py-14 md:py-20 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-12">
          <section aria-labelledby="expect">
            <h2 id="expect" className="text-h2 font-extrabold text-ink">What to expect</h2>
            <ol className="mt-6 space-y-4">
              {t.whatToExpect.map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-800 text-sm font-bold text-white nb-tnum" aria-hidden="true">{i + 1}</span>
                  <p className="pt-1 text-[1.0625rem] leading-relaxed text-ink">{s}</p>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="included" className="grid gap-4 sm:grid-cols-2">
            <h2 id="included" className="sr-only">What the price covers</h2>
            <div className="rounded-[var(--radius)] bg-mint-50 p-6">
              <h3 className="font-bold text-ink">Included</h3>
              <ul className="mt-3 space-y-2.5">
                {t.included.map((x) => (
                  <li key={x} className="flex gap-2.5 text-[0.9375rem] text-ink"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />{x}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-[var(--radius)] border border-line p-6">
              <h3 className="font-bold text-ink">Not included</h3>
              <ul className="mt-3 space-y-2.5">
                {t.notIncluded.map((x) => (
                  <li key={x} className="flex gap-2.5 text-[0.9375rem] text-ink-muted"><Minus className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{x}</li>
                ))}
              </ul>
            </div>
          </section>
          <section aria-labelledby="after">
            <h2 id="after" className="text-h2 font-extrabold text-ink">Afterwards</h2>
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink">{t.aftercare}</p>
          </section>
          <section aria-labelledby="tfaq">
            <h2 id="tfaq" className="mb-6 text-h2 font-extrabold text-ink">Common questions</h2>
            <Faq items={t.faqs} />
          </section>
        </div>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="nb-card p-6">
            <h2 className="text-sm font-bold tracking-[0.12em] text-teal-700 uppercase">Who does this</h2>
            <ul className="mt-4 space-y-4">
              {team.map((c) => (
                <li key={c.id} className="flex items-center gap-3">
                  <InitialsAvatar clinician={c} />
                  <div>
                    <p className="font-semibold text-ink">{c.name}</p>
                    <p className="text-sm text-ink-muted">{c.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          {others.length > 0 && (
            <div className="nb-card p-6">
              <h2 className="text-sm font-bold tracking-[0.12em] text-teal-700 uppercase">Related</h2>
              <ul className="mt-3 divide-y divide-line">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/treatments/${o.slug}`} className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold text-ink hover:text-teal-800">
                      {o.name}
                      <span className="text-sm text-ink-muted nb-tnum">{formatPrice(o)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </PageShell>
  )
}
