import type { Metadata } from "next"
import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { LogoMark } from "@/components/site/logo"
import { AdminNav } from "@/components/admin/admin-nav"
import { ResetDemo } from "@/components/admin/reset-demo"
import { TooltipProvider } from "@/components/ui/tooltip"

export const metadata: Metadata = {
  title: { default: "Clinic admin", template: "%s · Clinic admin" },
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <TooltipProvider>
      <div className="flex min-h-dvh flex-col bg-mint-50 lg:flex-row">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white p-4 lg:flex">
          <Link href="/admin" className="flex items-center gap-2.5 rounded-xl p-2">
            <LogoMark />
            <span className="leading-tight">
              <span className="block font-extrabold text-ink">Northbridge</span>
              <span className="block text-xs font-semibold text-ink-muted">Clinic admin</span>
            </span>
          </Link>
          <div className="mt-6"><AdminNav orientation="vertical" /></div>
          <div className="mt-auto space-y-3 rounded-2xl bg-mint-50 p-4 text-sm">
            <p className="font-semibold text-ink">Demo admin</p>
            <p className="text-ink-muted">Bookings live in this browser. Anything a visitor books on the site shows up here.</p>
            <ResetDemo />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur lg:static lg:bg-transparent lg:backdrop-blur-none">
            <div className="flex h-16 items-center justify-between gap-3 px-4 lg:h-[4.5rem] lg:px-8">
              <Link href="/admin" className="flex items-center gap-2 lg:hidden">
                <LogoMark className="size-8" />
                <span className="font-extrabold text-ink">Admin</span>
              </Link>
              <p className="hidden text-sm text-ink-muted lg:block">Northbridge Dental · {"Headingley, Leeds"}</p>
              <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-teal-800 hover:bg-mint-100">
                View site <ExternalLink className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="border-t border-line px-3 py-2 lg:hidden">
              <AdminNav orientation="horizontal" />
            </div>
          </header>
          <main id="main" className="flex-1 px-4 pb-16 lg:px-8">{children}</main>
          <footer className="flex flex-col gap-1 border-t border-line px-4 py-5 text-[0.8125rem] text-ink-muted lg:flex-row lg:justify-between lg:px-8">
            <p>Northbridge is a Boolean Works product · <a className="font-semibold text-teal-800 hover:underline" href="https://booleanworks.com">booleanworks.com</a></p>
            <p>Business details shown are sample content.</p>
          </footer>
        </div>
      </div>
    </TooltipProvider>
  )
}
