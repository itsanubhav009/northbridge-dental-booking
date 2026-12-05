import { cn } from "cn"
import type { Clinician } from "@/lib/types"

const tones: Record<Clinician["tone"], string> = {
  teal: "bg-teal-800 text-white",
  coral: "bg-coral-100 text-[#8a2e14]",
  mint: "bg-mint-200 text-teal-900",
  ink: "bg-ink text-mint-100",
}

/** Initials-only avatar. The product never shows photos of staff. */
export function InitialsAvatar({
  clinician,
  size = "md",
  className,
}: {
  clinician: Pick<Clinician, "initials" | "tone" | "name">
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full font-bold tracking-wide",
        size === "sm" && "size-8 text-[0.6875rem]",
        size === "md" && "size-11 text-sm",
        size === "lg" && "size-14 text-base",
        tones[clinician.tone],
        className,
      )}
    >
      {clinician.initials}
    </span>
  )
}
