import * as React from "react";

export type ButtonVariant =
  | "primary"
  | "gold"
  | "secondary"
  | "outlineDark"
  | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-navy-900 text-white hover:bg-navy-800 focus-visible:ring-navy-900 border border-navy-900 shadow-xs",
  gold: "bg-gold-500 text-navy-950 font-semibold hover:bg-gold-400 focus-visible:ring-gold-500 border border-gold-500 shadow-xs",
  secondary:
    "bg-white text-navy-900 hover:bg-ivory-100 focus-visible:ring-navy-900 border border-border-subtle shadow-xs",
  outlineDark:
    "bg-transparent text-white hover:bg-white/10 focus-visible:ring-gold-400 border border-white/30",
  ghost:
    "bg-transparent text-navy-900 hover:bg-ivory-100 focus-visible:ring-navy-900 border border-transparent",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm rounded-md gap-1.5",
  md: "h-11 px-5 text-sm rounded-md gap-2",
  lg: "h-12 px-6 text-base rounded-md gap-2",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return [
    "inline-flex items-center justify-center font-medium transition-colors duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
    "disabled:opacity-55 disabled:pointer-events-none cursor-pointer whitespace-nowrap",
    variantStyles[variant],
    sizeStyles[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={buttonClasses({ variant, size, className })}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
