import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:     "border-transparent bg-primary text-primary-foreground",
        secondary:   "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-white",
        outline:     "text-foreground",
        purple:      "border-transparent bg-[#bd93f9]/20 text-[#bd93f9]",
        green:       "border-transparent bg-[#50fa7b]/20 text-[#50fa7b]",
        red:         "border-transparent bg-[#ff5555]/20 text-[#ff5555]",
        yellow:      "border-transparent bg-[#f1fa8c]/20 text-[#f1fa8c]",
        cyan:        "border-transparent bg-[#8be9fd]/20 text-[#8be9fd]",
        pink:        "border-transparent bg-[#ff79c6]/20 text-[#ff79c6]",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
