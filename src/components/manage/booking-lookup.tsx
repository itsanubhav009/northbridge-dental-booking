"use client"

import Link from "next/link"
import { useParams, useSearchParams } from "next/navigation"
import { SearchX } from "lucide-react"
import { findBooking, useStore, type StoreState } from "@/lib/store"
import type { Booking } from "@/lib/types"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Resolves /…/[ref]?t=token to a booking, with real loading and not-found states. */
export function BookingLookup({ children }: { children: (b: Booking, store: StoreState) => React.ReactNode }) {
  const { ref } = useParams<{ ref: string }>()
  const token = useSearchParams().get("t")
  const store = useStore()
  if (!store) return <LookupSkeleton />
  const booking = findBooking(store, decodeURIComponent(ref))
  if (!booking || booking.token !== token) return <NotFound refCode={decodeURIComponent(ref)} />
  return <>{children(booking, store)}</>
}

export function LookupSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading booking">
      <Skeleton className="h-10 w-2/3 rounded-xl" />
      <Skeleton className="h-48 w-full rounded-2xl" />
      <Skeleton className="h-32 w-full rounded-2xl" />
    </div>
  )
}

function NotFound({ refCode }: { refCode: string }) {
  return (
    <div className="nb-card mx-auto max-w-xl p-8 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-coral-100 text-[#8a2e14]" aria-hidden="true">
        <SearchX className="size-7" />
      </span>
      <h1 className="mt-5 text-2xl font-extrabold text-ink">We can&rsquo;t find that booking</h1>
      <p className="mt-3 text-ink-muted">
        Booking <span className="font-semibold text-ink">{refCode}</span> isn&rsquo;t on this device, or the link is incomplete. In this demo, bookings are saved in the browser you booked from. Open the link from the same browser, or call us on 07700 900418.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Link href="/book" className={buttonVariants({ variant: "cta" })}>Make a booking</Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>Back to home</Link>
      </div>
    </div>
  )
}
