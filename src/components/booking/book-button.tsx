"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "cn"
import { buttonVariants, type ButtonVariantProps } from "@/components/ui/button"
import { useBooking } from "./booking-context"

type Props = {
  treatment?: string
  children?: React.ReactNode
  className?: string
  arrow?: boolean
} & ButtonVariantProps

/**
 * A real link to /book (works without JS and on desktop). On phones it opens
 * the booking bottom sheet instead, so the visitor never leaves the page.
 */
export function BookButton({ treatment, children = "Book now", className, arrow = false, variant = "cta", size }: Props) {
  const { openBooking } = useBooking()
  const href = treatment ? `/book?treatment=${treatment}` : "/book"
  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(buttonVariants({ variant, size }), className)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        if (window.matchMedia("(max-width: 767px)").matches) {
          e.preventDefault()
          openBooking(treatment)
        }
      }}
    >
      {children}
      {arrow && <ArrowRight className="transition-transform duration-[var(--nb-dur-base)] group-hover/button:translate-x-0.5" />}
    </Link>
  )
}
