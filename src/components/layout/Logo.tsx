/** Two sails on a waterline. Colours are fixed so it reads on light and dark. */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="9" fill="var(--navy-900)" />
      <path d="M7 28C8 18 13.500 10.500 21 7c1.500 8 .5 15-3 21Z" fill="var(--gold-500)" />
      <path d="M20.500 28c3-4.500 4.200-9 4-14 5 3 8 8 8.500 14Z" fill="#fff" />
      <path d="M7 32.500h26" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
