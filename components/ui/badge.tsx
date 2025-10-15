import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground",

        // Custom
        "On Hire": "bg-emerald-100 text-emerald-800 border-emerald-200",
        "Spot Charter": "bg-emerald-300 text-emerald-900 border-emerald-400",
        Sailing: "bg-blue-100 text-blue-800 border-blue-200",
        Docking: "bg-cyan-100 text-cyan-800 border-cyan-200",
        "Breakdown (SOS)": "bg-red-100 text-red-800 border-red-200",
        Standby: "bg-slate-100 text-slate-800 border-slate-200",
        "Off Hire": "bg-gray-200 text-gray-900 border-gray-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
