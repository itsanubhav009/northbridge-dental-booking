"use client"

import { RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { actions } from "@/lib/store"
import { Button } from "@/components/ui/button"

export function ResetDemo() {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        actions.resetDemo()
        toast.success("Demo data reset", { description: "Sample bookings and default rules restored." })
      }}
    >
      <RotateCcw className="size-4" /> Reset demo data
    </Button>
  )
}
