function KpiSkeletonCell() {
  return (
    <div className="flex min-h-[84px] flex-col justify-center gap-2 bg-slate-800 p-3">
      <div className="h-2.5 w-20 animate-pulse rounded bg-slate-700" />
      <div className="h-5 w-16 animate-pulse rounded bg-slate-700" />
    </div>
  );
}

export default function DashboardLoading() {
  return (
    <div className="space-y-4">
      <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[400px_1fr]">
        <section className="overflow-hidden rounded-lg bg-slate-700">
          <div className="grid grid-cols-2 gap-px bg-slate-700">
            <div className="col-span-2 bg-slate-800 px-3 pb-1 pt-2">
              <span className="text-[11px] font-medium uppercase tracking-wide text-slate-300">
                Ringkasan Bulan Ini
              </span>
            </div>
            {Array.from({ length: 4 }).map((_, i) => (
              <KpiSkeletonCell key={`a-${i}`} />
            ))}

            <div className="col-span-2 border-t border-slate-700/60 bg-slate-800 px-3 pb-1 pt-3">
              <span className="text-[11px] font-medium uppercase tracking-wide text-slate-300">
                Status Pengiriman
              </span>
            </div>
            {Array.from({ length: 4 }).map((_, i) => (
              <KpiSkeletonCell key={`b-${i}`} />
            ))}
          </div>
        </section>

        <div className="h-[200px] animate-pulse rounded-lg border border-gray-200 bg-gray-100" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-[200px] animate-pulse rounded-lg border border-gray-200 bg-gray-100" />
        <div className="h-[200px] animate-pulse rounded-lg border border-gray-200 bg-gray-100" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-36 animate-pulse rounded-lg border border-gray-200 bg-gray-100" />
        <div className="h-36 animate-pulse rounded-lg border border-gray-200 bg-gray-100" />
      </div>
    </div>
  );
}
