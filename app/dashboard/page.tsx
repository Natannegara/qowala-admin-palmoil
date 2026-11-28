import Link from "next/link";

export const dynamic = "force-dynamic";

function MenuCard({
  title,
  description,
  href,
  disabled,
}: {
  title: string;
  description: string;
  href?: string;
  disabled?: boolean;
}) {
  const content = (
    <div
      className={`rounded-lg border p-5 shadow-sm transition ${
        disabled
          ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
          : "border-gray-200 bg-white hover:border-green-600 hover:shadow-md"
      }`}
    >
      <h2 className="mb-1 text-base font-semibold">{title}</h2>
      <p className="text-sm">{description}</p>
      {disabled && (
        <span className="mt-2 inline-block rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-500">
          Segera hadir
        </span>
      )}
    </div>
  );

  if (disabled || !href) {
    return content;
  }

  return <Link href={href}>{content}</Link>;
}

export default function DashboardPage() {
  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold text-gray-900">Dashboard</h1>
      <p className="mb-6 text-sm text-gray-500">
        Pilih menu untuk melanjutkan.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        <MenuCard
          title="Pencatatan Produksi"
          description="Catat, lihat, ubah, dan ekspor data panen harian."
          href="/dashboard/produksi"
        />
        <MenuCard
          title="Laporan"
          description="Rekap & analisis produksi per periode."
          disabled
        />
        <MenuCard
          title="Master Data"
          description="Kelola data blok, pemanen, dan mandor."
          disabled
        />
      </div>
    </div>
  );
}
