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
    "bg-navy-900 text-white hover:bg-navy-800 focus-visible:ring-navy-900 border border-navy-900",
  gold: "bg-gold-500 text-navy-950 font-semibold hover:bg-gold-400 focus-visible:ring-gold-500 border border-gold-500",
  secondary:
    "bg-white text-navy-900 hover:border-navy-900/50 focus-visible:ring-navy-900 border border-navy-900/20",
  outlineDark:
    "bg-transparent text-white hover:bg-white/10 focus-visible:ring-gold-400 border border-white/30",
  ghost:
    "bg-transparent text-navy-900 hover:bg-ivory-100 focus-visible:ring-navy-900 border border-transparent",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-10 px-3.5 text-[0.95rem] rounded-lg gap-1.5",
  md: "h-11 px-5 text-base rounded-lg gap-2",
  lg: "h-13 px-7 text-lg rounded-lg gap-2",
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
    "inline-flex items-center justify-center font-medium transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]",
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
