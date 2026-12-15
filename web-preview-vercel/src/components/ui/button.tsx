import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-medium outline-none transition-[filter,color,background-color,border-color,transform] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--accent)] text-[var(--accent-text)] shadow-[0_8px_20px_var(--accent-shadow)] hover:brightness-105 active:brightness-95",
        destructive:
          "bg-[var(--accent)] text-[var(--accent-text)] shadow-[0_8px_20px_var(--accent-shadow)] hover:brightness-105",
        outline:
          "border border-[var(--accent-line)] bg-[var(--tint)] text-[var(--accent)] hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-text)]",
        secondary:
          "border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--ink)] hover:border-[var(--accent-line)] hover:bg-[var(--tint)] hover:text-[var(--accent)]",
        ghost: "text-[var(--muted-text)] hover:bg-[var(--hover)] hover:text-[var(--ink)]",
        link: "text-[var(--accent)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 gap-1.5 px-3 text-[13px]",
        lg: "h-[50px] rounded-[15px] px-5 text-[15.5px] tracking-[0.06em]",
        icon: "size-8 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
