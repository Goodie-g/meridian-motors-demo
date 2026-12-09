import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em]",
  {
    variants: {
      variant: {
        default: "border-transparent bg-ink text-paper",
        outline: "border-line bg-transparent text-ink-soft",
        ember: "border-transparent bg-ember text-paper",
        sand: "border-transparent bg-sand text-ink-soft",
        success: "border-transparent bg-success/12 text-success",
        available: "border-transparent bg-available text-available-ink",
        reserved: "border-transparent bg-reserved text-reserved-ink",
        warning: "border-transparent bg-amber-500/15 text-amber-800",
        muted: "border-transparent bg-ink/6 text-ink-muted",
        sold: "border-transparent bg-ink/80 text-paper",
      },
    },
    defaultVariants: {
      variant: "outline",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
