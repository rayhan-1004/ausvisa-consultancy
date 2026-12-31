"use client";

import { Search } from "lucide-react";

export function SearchField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-600"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder={placeholder}
        className="h-12 w-full rounded-lg border border-navy-900/25 bg-white pl-11 pr-3 text-base text-ink-900 placeholder:text-ink-600/80 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
      />
    </div>
  );
}
