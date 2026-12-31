"use client";

/** Single-choice filter. Buttons report aria-pressed; the caller owns state. */
export function FilterPills({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.key)}
            className={[
              "h-11 cursor-pointer rounded-full px-4 text-base font-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900",
              active
                ? "bg-navy-900 text-white"
                : "bg-ivory-100 text-navy-900 hover:bg-navy-900/15",
            ].join(" ")}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
