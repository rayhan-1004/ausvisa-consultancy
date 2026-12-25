export default function VisasLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading visas"
      className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="h-10 w-72 animate-pulse rounded bg-ivory-100" />
      <div className="mt-3 h-5 w-96 max-w-full animate-pulse rounded bg-ivory-100" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="h-56 animate-pulse rounded-lg bg-ivory-100" />
        ))}
      </div>
    </div>
  );
}
