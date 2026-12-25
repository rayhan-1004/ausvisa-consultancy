import * as React from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", label, error, helperText, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-navy-900"
          >
            {label}
          </label>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          className={[
            "block w-full h-11 rounded-md border bg-white px-3.5 text-sm text-ink-900",
            "placeholder:text-ink-600/60 transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900",
            "disabled:bg-ivory-100 disabled:cursor-not-allowed",
            error
              ? "border-red-600 focus:border-red-600 focus:ring-red-600/15"
              : "border-border-subtle",
            className,
          ].join(" ")}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-red-700" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-ink-600">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
