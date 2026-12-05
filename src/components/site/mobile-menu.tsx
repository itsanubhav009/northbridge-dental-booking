"use client"

import Link from "next/link"
import { useState } from "react"
import { Menu, Phone } from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { navLinks } from "./nav-links"
import { clinic } from "@/lib/data/clinic"
import { Button } from "@/components/ui/button"
import { BookButton } from "@/components/booking/book-button"

export function MobileMenu() {
  const [open, setOpen] = useState(false)
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu className="size-6" />
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-teal-900/30 backdrop-blur-[2px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content className="fixed inset-x-3 top-3 z-50 rounded-2xl bg-white p-3 shadow-nb-lg data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-top-2 data-closed:animate-out data-closed:fade-out-0">
          <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">Site navigation</DialogPrimitive.Description>
          <nav className="flex flex-col">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center rounded-xl px-4 text-lg font-semibold text-ink hover:bg-mint-50"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
            <a href={clinic.phoneHref} className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--nb-radius-sm)] border border-input font-semibold text-ink">
              <Phone className="size-4" /> Call
            </a>
            <span onClick={() => setOpen(false)} className="contents">
              <BookButton size="lg" className="h-12">Book now</BookButton>
            </span>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
