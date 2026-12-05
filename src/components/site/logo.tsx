import { cn } from "cn"

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("size-9 shrink-0", className)}>
      <rect width="40" height="40" rx="12" fill="var(--nb-teal-800)" />
      {/* A bridge arch that doubles as a tooth crown */}
      <path
        d="M10 28.5V19c0-5.8 4.5-10 10-10s10 4.2 10 10v9.5"
        fill="none"
        stroke="var(--nb-mint-100)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M15.5 28.5v-6.2a4.5 4.5 0 0 1 9 0v6.2" fill="none" stroke="var(--nb-coral-500)" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("flex flex-col leading-none", inverted ? "text-white" : "text-ink")}>
        <span className="text-[1.0625rem] font-extrabold tracking-[-0.02em]">Northbridge</span>
        <span className={cn("mt-1 text-[0.6875rem] font-semibold tracking-[0.18em] uppercase", inverted ? "text-mint-200" : "text-teal-700")}>
          Dental · Leeds
        </span>
      </span>
    </span>
  )
}
