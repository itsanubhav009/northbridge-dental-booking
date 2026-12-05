"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BellRing, CalendarDays, ListChecks, Settings2 } from "lucide-react"
import { cn } from "cn"

export const adminLinks = [
  { href: "/admin", label: "Calendar", icon: CalendarDays },
  { href: "/admin/bookings", label: "Bookings", icon: ListChecks },
  { href: "/admin/availability", label: "Availability", icon: Settings2 },
  { href: "/admin/reminders", label: "Reminders", icon: BellRing },
] as const

export function AdminNav({ orientation }: { orientation: "vertical" | "horizontal" }) {
  const path = usePathname()
  return (
    <nav aria-label="Admin" className={cn(orientation === "vertical" ? "flex flex-col gap-1" : "flex gap-1 overflow-x-auto")}>
      {adminLinks.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href)
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-3 text-[0.9375rem] font-semibold transition-colors",
              active ? "bg-teal-800 text-white shadow-nb-sm" : "text-ink-muted hover:bg-mint-100 hover:text-ink",
            )}
          >
            <l.icon className="size-[1.125rem]" aria-hidden="true" />
            {l.label}
          </Link>
        )
      })}
    </nav>
  )
}
