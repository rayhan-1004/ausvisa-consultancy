export default function DashboardLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard"
      className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="h-80 animate-pulse rounded-lg bg-ivory-100" />
        </div>
        <div className="space-y-6 lg:col-span-9">
          <div className="h-9 w-56 animate-pulse rounded bg-ivory-100" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-24 animate-pulse rounded-lg bg-ivory-100" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-lg bg-ivory-100" />
        </div>
      </div>
    </div>
  );
}
