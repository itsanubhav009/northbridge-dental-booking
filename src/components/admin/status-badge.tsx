import { cn } from "cn"
import type { BookingStatus } from "@/lib/types"

const styles: Record<BookingStatus, string> = {
  confirmed: "bg-mint-100 text-teal-900",
  arrived: "bg-[#dbeafe] text-[#1e3a8a]",
  completed: "bg-[#e7f6ec] text-[#14532d]",
  "no-show": "bg-coral-100 text-[#8a2e14]",
  cancelled: "bg-[#f1f1f1] text-[#525252] line-through",
}

export function StatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold capitalize", styles[status], className)}>
      {status.replace("-", " ")}
    </span>
  )
}
