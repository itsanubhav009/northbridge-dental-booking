import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BellRing, Bus, CalendarClock, Check, Clock, MessageCircle, SquareParking, Sunrise, Tag } from "lucide-react"
import { SiteHeader } from "@/components/site/header"
import { SiteFooter } from "@/components/site/footer"
import { SectionHeading } from "@/components/site/section-heading"
import { InitialsAvatar } from "@/components/site/avatar"
import { BookButton } from "@/components/booking/book-button"
import { TreatmentIcon } from "@/components/booking/treatment-icon"
import { NextFreeCard } from "@/components/home/next-free"
import { OpenNow } from "@/components/home/open-now"
import { AreaMap } from "@/components/home/area-map"
import { ReviewsWidget } from "@/components/home/reviews-widget"
import { Faq } from "@/components/home/faq"
import { buttonVariants } from "@/components/ui/button"
import { treatments, formatPrice } from "@/lib/data/treatments"
import { clinicians } from "@/lib/data/clinicians"
import { clinic, faqs, policies } from "@/lib/data/clinic"
import { WEEKDAYS, defaultRules } from "@/lib/availability"
import { label12h } from "@/lib/time"
import heroImg from "../../public/images/clinic-hero.jpg"
import roomImg from "../../public/images/clinic-room.jpg"

const steps = [
  { title: "Pick a treatment", body: "Every option shows its length and price before you choose." },
  { title: "Choose who you see", body: "A named clinician, or the first one free." },
  { title: "Tap a live time", body: "Only real, open times. Taken ones fade out as they go." },
  { title: "Confirm", body: "Name, email, mobile. Your confirmation and calendar invite arrive straight away." },
]

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        {/* Hero */}
        <section className="relative overflow-hidden bg-mint-100 bg-[radial-gradient(48rem_32rem_at_92%_-8%,rgb(255_255_255/0.75),transparent_70%),radial-gradient(40rem_30rem_at_-10%_110%,var(--nb-mint-200),transparent_70%)]">
          <div className="nb-container relative grid items-center gap-10 py-10 md:grid-cols-[1.08fr_0.92fr] md:gap-14 md:py-20 lg:py-24">
            <div className="animate-nb-rise">
              <p className="nb-eyebrow">Private dentist · {clinic.area}</p>
              <h1 className="mt-4 text-display font-extrabold text-ink">
                Book your dentist in{" "}
                <span className="relative whitespace-nowrap text-teal-800">
                  60 seconds
                  <svg aria-hidden="true" viewBox="0 0 300 18" preserveAspectRatio="none" className="absolute -bottom-1.5 left-0 h-3 w-full md:-bottom-2.5 md:h-4">
                    <path d="M3 13c60-8 140-11 294-6" fill="none" stroke="var(--nb-coral-500)" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                </span>
                .
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted md:text-xl">
                Real appointment times, upfront prices and reminders by text or WhatsApp. No phone queue, no call-backs.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <BookButton size="xl" arrow className="w-full sm:w-auto">Book in 60 seconds</BookButton>
                <Link href="/prices" className={buttonVariants({ variant: "outline", size: "xl", className: "w-full bg-white/70 sm:w-auto" })}>
                  See prices
                </Link>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-[0.9375rem] font-medium text-ink">
                {["Live availability", "Prices before you book", "Free changes up to 24h"].map((x) => (
                  <li key={x} className="flex items-center gap-2">
                    <span className="grid size-5 place-items-center rounded-full bg-teal-800 text-white" aria-hidden="true">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-md md:max-w-none">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-nb-lg md:aspect-[4/5]">
                <Image
                  src={heroImg}
                  alt="A bright, modern treatment room with a dental chair"
                  fill
                  priority
                  placeholder="blur"
                  sizes="(min-width: 768px) 42vw, 92vw"
                  className="object-cover"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-teal-900/25 via-transparent to-transparent" />
              </div>
              {/* Floating reminder preview (decorative) */}
              <div aria-hidden="true" className="absolute -top-4 right-3 hidden w-60 rounded-2xl rounded-tr-md bg-white p-3.5 shadow-nb-lg md:-right-6 md:block lg:top-10">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                  <MessageCircle className="size-3.5" /> Reminder · WhatsApp
                </p>
                <p className="mt-1.5 text-sm leading-snug text-ink">
                  Hi Sophie, see you tomorrow at 9:15am for your hygiene clean with Priya.
                </p>
              </div>
              <div className="relative -mt-8 px-3 md:absolute md:bottom-8 md:-left-10 md:mt-0 md:w-[23rem] md:px-0">
                <NextFreeCard />
              </div>
            </div>
          </div>
        </section>

        {/* Policies (no invented social proof — what the clinic commits to) */}
        <section aria-label="Our policies" className="border-b border-line bg-white">
          <div className="nb-container grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
            {policies.map((p, i) => {
              const Icon = [Tag, CalendarClock, BellRing, Sunrise][i] ?? Tag
              return (
              <div key={p.title} className="flex gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-mint-100 text-teal-800" aria-hidden="true">
                  <Icon className="size-[1.125rem]" />
                </span>
                <div>
                  <h2 className="font-bold text-ink">{p.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{p.body}</p>
                </div>
              </div>
              )
            })}
          </div>
        </section>

        {/* Treatments */}
        <section className="nb-section" aria-labelledby="treatments-title">
          <div className="nb-container">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                id="treatments-title"
                eyebrow="Treatments"
                title="Everything you'd book a dentist for"
                lead="Fixed-price appointments you can book online right now. Bigger treatment is planned and quoted in writing first."
              />
              <Link href="/treatments" className={buttonVariants({ variant: "outline", className: "self-start md:self-auto" })}>
                All treatments <ArrowRight />
              </Link>
            </div>
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {treatments.map((t) => (
                <li key={t.slug} className="group nb-card relative flex flex-col p-5 transition-[box-shadow,transform] duration-[var(--nb-dur-base)] ease-nb-out hover:-translate-y-0.5 hover:shadow-nb-md">
                  <span className="grid size-12 place-items-center rounded-2xl bg-mint-100 text-teal-800 transition-colors group-hover:bg-teal-800 group-hover:text-white" aria-hidden="true">
                    <TreatmentIcon slug={t.slug} className="size-6" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-ink">
                    <Link href={`/treatments/${t.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {t.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 flex-1 text-[0.9375rem] leading-relaxed text-ink-muted">{t.short}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                    <span className="text-sm text-ink-muted">
                      <Clock className="mr-1 inline size-3.5 -translate-y-px" aria-hidden="true" />
                      {t.durationMin} min
                    </span>
                    <span className="font-bold text-teal-800 nb-tnum">{formatPrice(t)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How booking works */}
        <section id="how-it-works" className="nb-section scroll-mt-20 bg-mint-50" aria-labelledby="how-title">
          <div className="nb-container grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <SectionHeading
                id="how-title"
                eyebrow="How booking works"
                title="Four taps. About a minute."
                lead="No account, no password and no waiting for a call-back. If a time shows, you can have it."
              />
              <BookButton size="lg" arrow className="mt-8">Start booking</BookButton>
            </div>
            <ol className="grid gap-4 sm:grid-cols-2">
              {steps.map((s, i) => (
                <li key={s.title} className="nb-card relative p-6">
                  <span
                    data-step={`0${i + 1}`}
                    aria-hidden="true"
                    className="block text-[2.5rem] leading-none font-extrabold text-mint-300 nb-tnum before:content-[attr(data-step)]"
                  />
                  <h3 className="mt-3 text-lg font-bold text-ink">
                    <span className="sr-only">Step {i + 1}: </span>
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-muted">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Prices preview */}
        <section className="nb-section" aria-labelledby="prices-title">
          <div className="nb-container grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading
              id="prices-title"
              eyebrow="Prices"
              title="The price is on the button"
              lead="What you see is what that appointment costs. You pay at the clinic, by card or phone."
            />
            <div className="nb-card overflow-hidden">
              <table className="w-full text-left text-[0.9375rem]">
                <caption className="sr-only">Appointment prices</caption>
                <thead className="bg-mint-50 text-xs tracking-[0.1em] text-ink-muted uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-bold">Appointment</th>
                    <th scope="col" className="hidden px-5 py-3.5 font-bold sm:table-cell">Length</th>
                    <th scope="col" className="px-5 py-3.5 text-right font-bold">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {treatments.map((t) => (
                    <tr key={t.slug}>
                      <th scope="row" className="px-5 py-4 font-semibold text-ink">
                        <Link href={`/treatments/${t.slug}`} className="hover:text-teal-800 hover:underline">{t.name}</Link>
                      </th>
                      <td className="hidden px-5 py-4 text-ink-muted nb-tnum sm:table-cell">{t.durationMin} min</td>
                      <td className="px-5 py-4 text-right font-bold text-teal-800 nb-tnum">{formatPrice(t)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-line bg-mint-50 px-5 py-4">
                <Link href="/prices" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-teal-800 hover:underline">
                  Full price list, including crowns and implants <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="nb-section bg-mint-50" aria-labelledby="team-title">
          <div className="nb-container">
            <SectionHeading id="team-title" eyebrow="The team" title="Who you'll see" lead="Four clinicians, each with set days, so you can book the person you know." />
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {clinicians.map((c) => (
                <li key={c.id} className="nb-card p-6">
                  <InitialsAvatar clinician={c} size="lg" />
                  <h3 className="mt-4 text-lg font-bold text-ink">{c.name}</h3>
                  <p className="text-sm font-semibold text-teal-700">{c.role}</p>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">{c.focus}</p>
                  <p className="mt-4 flex gap-1">
                    <span className="sr-only">Works {c.days.map((d) => dayNames[d]).join(", ")}</span>
                    {[1, 2, 3, 4, 5, 6].map((d) => (
                      <span
                        key={d}
                        aria-hidden="true"
                        title={dayNames[d]}
                        className={`grid size-7 place-items-center rounded-full text-[0.6875rem] font-bold ${c.days.includes(d as 1) ? "bg-teal-800 text-white" : "bg-white text-ink-muted ring-1 ring-line"}`}
                      >
                        {dayNames[d][0]}
                      </span>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Visit */}
        <section id="visit" className="nb-section scroll-mt-20" aria-labelledby="visit-title">
          <div className="nb-container grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <div>
              <SectionHeading id="visit-title" eyebrow="Visit us" title={`In the heart of ${clinic.area.split(",")[0]}`} />
              <div className="mt-6 flex h-7 items-start"><OpenNow /></div>
              <dl className="mt-6 divide-y divide-line rounded-[var(--radius)] border border-line">
                {WEEKDAYS.map((d) => {
                  const h = defaultRules.hours[d.day]
                  return (
                    <div key={d.day} className="flex justify-between px-5 py-3 text-[0.9375rem]">
                      <dt className="font-semibold text-ink">{d.long}</dt>
                      <dd className="text-ink-muted nb-tnum">{h.open ? `${label12h(h.start)} – ${label12h(h.end)}` : "Closed"}</dd>
                    </div>
                  )
                })}
              </dl>
              <ul className="mt-6 space-y-3 text-[0.9375rem] text-ink-muted">
                <li className="flex gap-3"><Bus className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden="true" />{clinic.transport}</li>
                <li className="flex gap-3"><SquareParking className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden="true" />{clinic.parking}</li>
              </ul>
            </div>
            <div className="grid gap-4">
              <div className="nb-card overflow-hidden">
                <AreaMap className="h-auto w-full" />
              </div>
              <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius)] shadow-nb-sm">
                <Image src={roomImg} alt="Treatment room with a dental chair, overhead light and a window" fill placeholder="blur" sizes="(min-width: 1024px) 55vw, 92vw" className="object-cover" />
              </div>
            </div>
          </div>
        </section>

        {/* Reviews: not-connected state */}
        <section className="pb-[var(--nb-space-section)]" aria-label="Reviews">
          <div className="nb-container">
            <ReviewsWidget />
          </div>
        </section>

        {/* FAQ */}
        <section className="nb-section bg-mint-50" aria-labelledby="faq-title">
          <div className="nb-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading id="faq-title" eyebrow="Questions" title="Before you book" lead={<>Anything else? Call {clinic.phoneDisplay} or WhatsApp the same number.</>} />
            <Faq items={faqs} />
          </div>
        </section>

        {/* CTA */}
        <section className="bg-teal-800">
          <div className="nb-container flex flex-col items-start gap-6 py-16 md:flex-row md:items-center md:justify-between md:py-20">
            <div>
              <h2 className="text-h1 font-extrabold text-white">Your next appointment is a minute away.</h2>
              <p className="mt-3 text-lg text-mint-200">Pick a time now. Change it free up to 24 hours before.</p>
            </div>
            <BookButton size="xl" arrow className="w-full shrink-0 md:w-auto">Book in 60 seconds</BookButton>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
