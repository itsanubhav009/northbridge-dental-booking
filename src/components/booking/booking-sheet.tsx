"use client"

import { X } from "lucide-react"
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerClose } from "@/components/ui/drawer"
import { BookingFlow } from "./booking-flow"

/** Mobile booking: a Vaul bottom sheet with a sticky progress bar. */
export function BookingSheet({
  open,
  onOpenChange,
  initialTreatment,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  initialTreatment?: string
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} repositionInputs={false}>
      <DrawerContent className="h-[92dvh] max-h-[92dvh] rounded-t-[1.5rem] border-0 bg-white data-[vaul-drawer-direction=bottom]:max-h-[92dvh]" data-testid="booking-sheet">
        <DrawerTitle className="sr-only">Book an appointment</DrawerTitle>
        <DrawerDescription className="sr-only">Choose a treatment, clinician and time, then add your details.</DrawerDescription>
        <BookingFlow
          variant="sheet"
          initialTreatment={initialTreatment}
          onBooked={() => onOpenChange(false)}
          closeButton={
            <DrawerClose asChild>
              <button type="button" aria-label="Close booking" className="-mr-2 grid size-11 place-items-center rounded-full text-ink hover:bg-mint-50">
                <X className="size-5" />
              </button>
            </DrawerClose>
          }
        />
      </DrawerContent>
    </Drawer>
  )
}
