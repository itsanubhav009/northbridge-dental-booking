import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

/**
 * Northbridge button. Every size is at least 44px tall on touch screens.
 * `cta` is the coral main-action style (dark ink text for AA contrast).
 */
const buttonBase = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--nb-radius-sm)] border border-transparent bg-clip-padding text-[0.9375rem] font-semibold whitespace-nowrap transition-[background-color,box-shadow,transform,color] duration-[var(--nb-dur-fast)] ease-nb-out outline-none select-none focus-visible:ring-0 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125rem]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-nb-sm hover:bg-teal-700",
        cta: "bg-coral-500 text-ink shadow-[0_1px_0_rgb(255_255_255/0.35)_inset,0_6px_16px_-6px_rgb(255_122_89/0.7)] hover:bg-coral-600",
        outline:
          "border-input bg-background text-ink hover:border-teal-600 hover:bg-mint-50 aria-expanded:bg-mint-50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-mint-200 aria-expanded:bg-mint-200",
        ghost:
          "text-ink hover:bg-mint-100 aria-expanded:bg-mint-100",
        destructive:
          "bg-[#fdecea] text-destructive hover:bg-[#fbd9d4]",
        link: "h-auto px-0 text-teal-800 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-4",
        xs: "h-11 px-3 text-[0.8125rem] md:h-8 md:px-2.5",
        sm: "h-11 px-3.5 text-sm md:h-9",
        lg: "h-12 px-6 text-base",
        xl: "h-14 rounded-[calc(var(--radius)*0.9)] px-7 text-[1.0625rem]",
        icon: "size-11",
        "icon-xs": "size-11 md:size-8",
        "icon-sm": "size-11 md:size-9",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/** Merged class string, safe to use on links and other elements. */
const buttonVariants = (props?: Parameters<typeof buttonBase>[0]) => cn(buttonBase(props))

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonBase> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export type ButtonVariantProps = VariantProps<typeof buttonBase>
export { Button, buttonVariants }
