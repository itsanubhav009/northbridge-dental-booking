import Link from "next/link"
import { Logo } from "./logo"
import { clinic } from "@/lib/data/clinic"
import { WEEKDAYS, defaultRules } from "@/lib/availability"
import { label12h } from "@/lib/time"

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-teal-900 text-mint-100">
      <div className="nb-container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:py-16">
        <div className="max-w-xs">
          <Logo inverted />
          <p className="mt-4 text-sm leading-relaxed text-mint-200">
            A private dental clinic in {clinic.area}. Book online in about a minute, any time of day.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">Visit</h2>
          <ul className="mt-3 space-y-2 text-sm text-mint-200">
            <li>{clinic.area}, {clinic.postcodeArea}</li>
            <li>
              <a className="hover:text-white" href={clinic.phoneHref}>{clinic.phoneDisplay}</a>
            </li>
            <li>
              <a className="hover:text-white" href={`mailto:${clinic.email}`}>{clinic.email}</a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">Opening hours</h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm text-mint-200">
            {WEEKDAYS.map((d) => {
              const h = defaultRules.hours[d.day]
              return (
                <div key={d.day} className="contents">
                  <dt>{d.short}</dt>
                  <dd className="nb-tnum">{h.open ? `${label12h(h.start)}–${label12h(h.end)}` : "Closed"}</dd>
                </div>
              )
            })}
          </dl>
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">Patients</h2>
          <ul className="mt-3 space-y-2 text-sm text-mint-200">
            <li><Link className="hover:text-white" href="/book">Book an appointment</Link></li>
            <li><Link className="hover:text-white" href="/treatments">Treatments</Link></li>
            <li><Link className="hover:text-white" href="/prices">Prices</Link></li>
            <li><Link className="hover:text-white" href="/admin">Clinic admin (demo)</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="nb-container flex flex-col gap-2 py-6 text-[0.8125rem] text-mint-200 md:flex-row md:items-center md:justify-between">
          <p>
            Northbridge is a Boolean Works product ·{" "}
            <a href="https://booleanworks.com" className="font-semibold text-white underline-offset-4 hover:underline">
              booleanworks.com
            </a>
          </p>
          <p>Business details shown are sample content.</p>
        </div>
      </div>
    </footer>
  )
}
