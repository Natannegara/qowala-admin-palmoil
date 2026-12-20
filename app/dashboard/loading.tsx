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
    <div className="flex h-full flex-col space-y-4">
      <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[400px_1fr]">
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

        <div className="space-y-4">
          <div className="h-[180px] animate-pulse rounded-lg bg-slate-800" />
          <div className="h-[180px] animate-pulse rounded-lg bg-slate-800" />
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="min-h-[120px] animate-pulse rounded-lg bg-slate-800" />
        <div className="min-h-[120px] animate-pulse rounded-lg bg-slate-800" />
        <div className="min-h-[120px] animate-pulse rounded-lg bg-slate-800" />
      </div>
    </div>
  );
}
