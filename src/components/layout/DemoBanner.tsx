export function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") {
    return null;
  }

  return (
    <div
      role="status"
      aria-label="Demo mode notice"
      className="w-full border-b border-gold-500/40 bg-navy-950 px-3 py-1.5 text-center text-[11px] font-medium leading-snug text-gold-300 sm:text-xs print:hidden"
    >
      <span className="font-semibold text-gold-400">Demo Website</span> — সকল
      তথ্য ও ফি ডেমো, চূড়ান্ত নয় / All information and fees are demo
      placeholders
    </div>
  );
}
