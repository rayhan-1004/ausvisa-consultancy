import * as React from "react";

export type BadgeVariant = "navy" | "gold" | "neutral" | "outline" | "demo";

const badgeVariants: Record<BadgeVariant, string> = {
  navy: "bg-navy-900 text-white border-navy-900",
  gold: "bg-gold-100 text-gold-600 border-gold-500/30",
  neutral: "bg-ivory-100 text-ink-700 border-border-subtle",
  outline: "bg-transparent text-navy-900 border-navy-900/25",
  demo: "bg-amber-50 text-amber-900 border-amber-300",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className = "",
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-sm border px-2.5 py-0.5 text-xs font-medium tracking-wide",
        badgeVariants[variant],
        className,
      ].join(" ")}
      {...props}
    />
  );
}
