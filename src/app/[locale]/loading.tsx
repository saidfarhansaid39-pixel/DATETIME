export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-2/3 max-w-md rounded-xl bg-muted" />
        <div className="h-5 w-1/2 max-w-sm rounded-lg bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-muted" />
          ))}
        </div>
      </div>
    </div>
  );
}
