export function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") {
    return null;
  }

  return (
    <div
      role="status"
      aria-label="Demo mode notice"
      className="w-full bg-navy-950 px-3 py-1.5 text-center text-xs leading-snug text-slate-100 sm:text-sm print:hidden"
    >
      <span className="font-semibold text-gold-400">Demo Website:</span> সকল
      তথ্য ও ফি ডেমো, চূড়ান্ত নয় | All information and fees are demo
      placeholders
    </div>
  );
}
