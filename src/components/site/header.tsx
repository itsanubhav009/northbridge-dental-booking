import Link from "next/link"
import { Phone } from "lucide-react"
import { Logo } from "./logo"
import { navLinks } from "./nav-links"
import { MobileMenu } from "./mobile-menu"
import { BookButton } from "@/components/booking/book-button"
import { clinic } from "@/lib/data/clinic"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/95">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:shadow-nb-md"
      >
        Skip to content
      </a>
      <div className="nb-container flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
        <Link href="/" aria-label="Northbridge Dental home" className="rounded-xl">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2.5 text-[0.9375rem] font-medium text-ink-muted transition-colors hover:bg-mint-50 hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 md:gap-3">
          <a
            href={clinic.phoneHref}
            className="hidden items-center gap-2 rounded-lg px-3 py-2.5 text-[0.9375rem] font-semibold text-teal-800 hover:bg-mint-50 lg:inline-flex"
          >
            <Phone className="size-4" aria-hidden="true" />
            {clinic.phoneDisplay}
          </a>
          <BookButton size="sm" className="px-4">Book now</BookButton>
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}
