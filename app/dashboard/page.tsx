import Link from "next/link";
import { productionRecordRepository } from "@/lib/repositories/production-record.repository";
import { pengirimanRepository } from "@/lib/repositories/pengiriman.repository";
import { buyerRepository } from "@/lib/repositories/buyer.repository";
import { taskRepository } from "@/lib/repositories/task.repository";
import {
  PENGIRIMAN_STATUS_LABELS,
  PENGIRIMAN_STATUS_VALUES,
} from "@/lib/validation/pengiriman-status";
import TrenProduksiChart from "@/components/dashboard/TrenProduksiChart";
import KualitasBuahChart from "@/components/dashboard/KualitasBuahChart";

export const dynamic = "force-dynamic";

function formatKg(value: number): string {
  return `${value.toLocaleString("id-ID", { maximumFractionDigits: 0 })} kg`;
}

function formatTanggalSingkat(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

type AktivitasItem = {
  id: string;
  tanggal: Date;
  teks: string;
};

export default async function DashboardPage() {
  const [
    totalProduksiBulanIni,
    jumlahPengirimanBulanIni,
    rataRataBjr,
    jumlahPks,
    pipelineStatus,
    trenProduksi,
    distribusiKualitas,
    totalPerBlok,
    tugasMendatang,
    produksiTerbaru,
    pengirimanTerbaru,
  ] = await Promise.all([
    productionRecordRepository.sumBeratBulanIni(),
    pengirimanRepository.countThisMonth(),
    productionRecordRepository.rataRataBjrBulanIni(),
    buyerRepository.count(),
    pengirimanRepository.countByStatus(),
    productionRecordRepository.trenProduksiBulanan(6),
    productionRecordRepository.distribusiKualitasBuah(),
    productionRecordRepository.totalPerBlok(),
    taskRepository.findUpcoming(5),
    productionRecordRepository.findRecent(5),
    pengirimanRepository.findRecent(5),
  ]);

  const aktivitas: AktivitasItem[] = [
    ...produksiTerbaru.map((r) => ({
      id: `produksi-${r.id}`,
      tanggal: r.createdAt,
      teks: `Panen dicatat: ${r.blok}, ${r.jumlahTbs} TBS (${formatKg(r.beratTotalKg)})`,
    })),
    ...pengirimanTerbaru.map((p) => ({
      id: `pengiriman-${p.id}`,
      tanggal: p.createdAt,
      teks: `Pengiriman ke ${p.buyer.nama}: ${formatKg(p.beratKg)}, status ${
        PENGIRIMAN_STATUS_LABELS[
          p.status as keyof typeof PENGIRIMAN_STATUS_LABELS
        ] ?? p.status
      }`,
    })),
  ]
    .sort((a, b) => b.tanggal.getTime() - a.tanggal.getTime())
    .slice(0, 8);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-1 text-xl font-semibold text-gray-900">
          Dashboard
        </h1>
        <p className="text-sm text-gray-500">
          Ringkasan produksi, pengiriman, dan tugas kebun.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Produksi Bulan Ini"
          value={formatKg(totalProduksiBulanIni)}
        />
        <StatCard
          label="Pengiriman Bulan Ini"
          value={String(jumlahPengirimanBulanIni)}
        />
        <StatCard
          label="Rata-rata BJR Bulan Ini"
          value={`${rataRataBjr.toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg`}
        />
        <StatCard label="PKS Aktif" value={String(jumlahPks)} />
      </div>

      {/* Pipeline pengiriman */}
      <section>
        <h2 className="mb-3 text-base font-semibold text-gray-900">
          Pipeline Pengiriman
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PENGIRIMAN_STATUS_VALUES.map((status) => (
            <div
              key={status}
              className="rounded-lg border border-gray-200 bg-white p-4 text-center"
            >
              <div className="text-2xl font-semibold text-gray-900">
                {pipelineStatus[status] ?? 0}
              </div>
              <div className="mt-1 text-xs text-gray-500">
                {PENGIRIMAN_STATUS_LABELS[status]}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-3 text-base font-semibold text-gray-900">
            Tren Produksi (6 Bulan Terakhir)
          </h2>
          <TrenProduksiChart data={trenProduksi} />
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-3 text-base font-semibold text-gray-900">
            Distribusi Kualitas Buah
          </h2>
          {Object.keys(distribusiKualitas).length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-400">
              Belum ada data produksi.
            </p>
          ) : (
            <KualitasBuahChart data={distribusiKualitas} />
          )}
        </section>
      </div>

      {/* Produksi per blok & tugas mendatang */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-3 text-base font-semibold text-gray-900">
            Produksi per Blok
          </h2>
          <div className="divide-y divide-gray-100 text-sm">
            {totalPerBlok.length === 0 && (
              <p className="py-4 text-center text-gray-400">
                Belum ada data produksi.
              </p>
            )}
            {totalPerBlok.map((b) => (
              <div
                key={b.blok}
                className="flex items-center justify-between py-2"
              >
                <span className="text-gray-700">{b.blok}</span>
                <span className="font-medium text-gray-900">
                  {formatKg(b.totalKg)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-3 text-base font-semibold text-gray-900">
            Tugas Mendatang
          </h2>
          <div className="divide-y divide-gray-100 text-sm">
            {tugasMendatang.length === 0 && (
              <p className="py-4 text-center text-gray-400">
                Tidak ada tugas yang mendatang.
              </p>
            )}
            {tugasMendatang.map((t) => (
              <div key={t.id} className="py-2">
                <div className="font-medium text-gray-900">{t.judul}</div>
                <div className="text-xs text-gray-500">
                  {t.dueDate
                    ? new Intl.DateTimeFormat("id-ID", {
                        dateStyle: "medium",
                      }).format(t.dueDate)
                    : "Tanpa tenggat"}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Aktivitas terbaru */}
      <section className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-gray-900">
          Aktivitas Terbaru
        </h2>
        <ul className="space-y-2 text-sm">
          {aktivitas.length === 0 && (
            <li className="py-4 text-center text-gray-400">
              Belum ada aktivitas.
            </li>
          )}
          {aktivitas.map((a) => (
            <li key={a.id} className="flex justify-between gap-4">
              <span className="text-gray-700">{a.teks}</span>
              <span className="whitespace-nowrap text-xs text-gray-400">
                {formatTanggalSingkat(a.tanggal)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Navigasi modul */}
      <section>
        <h2 className="mb-3 text-base font-semibold text-gray-900">Menu</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          <MenuCard
            title="Pencatatan Produksi"
            description="Catat, lihat, ubah, dan ekspor data panen harian."
            href="/dashboard/produksi"
          />
          <MenuCard
            title="Pengiriman PKS"
            description="Kelola pengiriman TBS ke PKS & status pengiriman."
            href="/dashboard/pengiriman"
          />
          <MenuCard
            title="Data PKS"
            description="Kelola daftar Pabrik Kelapa Sawit pembeli TBS."
            href="/dashboard/pks"
          />
          <MenuCard
            title="Tugas"
            description="Catat & pantau tugas-tugas operasional kebun."
            href="/dashboard/tugas"
          />
          <MenuCard
            title="Laporan"
            description="Rekap & analisis produksi per periode."
            disabled
          />
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="mt-1 text-xl font-semibold text-gray-900">{value}</div>
    </div>
  );
}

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
