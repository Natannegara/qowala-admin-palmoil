"use client";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <div className="flex items-center gap-2 rounded-lg border border-red-900/60 bg-slate-800 p-4">
        <span className="text-lg leading-none text-red-400">⚠</span>
        <div className="text-sm text-slate-300">
          Ringkasan tidak dapat dimuat.
          <button
            type="button"
            onClick={() => reset()}
            className="block mt-1 text-emerald-400 underline underline-offset-2"
          >
            Muat ulang
          </button>
        </div>
      </div>
    </div>
  );
}
