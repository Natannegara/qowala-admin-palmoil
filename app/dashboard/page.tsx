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
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
        <p className="text-xs text-gray-500">
          Ringkasan produksi, pengiriman, dan tugas kebun.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
        <h2 className="mb-2 text-sm font-semibold text-gray-900">
          Pipeline Pengiriman
        </h2>
        <div className="grid grid-cols-4 gap-3">
          {PENGIRIMAN_STATUS_VALUES.map((status) => (
            <div
              key={status}
              className="rounded-lg border border-gray-200 bg-white p-3 text-center"
            >
              <div className="text-xl font-semibold text-gray-900">
                {pipelineStatus[status] ?? 0}
              </div>
              <div className="mt-0.5 text-xs text-gray-500">
                {PENGIRIMAN_STATUS_LABELS[status]}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-gray-200 bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-gray-900">
            Tren Produksi (6 Bulan Terakhir)
          </h2>
          <TrenProduksiChart data={trenProduksi} />
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-gray-900">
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

      {/* Produksi per blok, tugas mendatang & aktivitas terbaru */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-lg border border-gray-200 bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-gray-900">
            Produksi per Blok
          </h2>
          <div className="max-h-36 divide-y divide-gray-100 overflow-y-auto text-sm">
            {totalPerBlok.length === 0 && (
              <p className="py-4 text-center text-gray-400">
                Belum ada data produksi.
              </p>
            )}
            {totalPerBlok.map((b) => (
              <div
                key={b.blok}
                className="flex items-center justify-between py-1.5"
              >
                <span className="text-gray-700">{b.blok}</span>
                <span className="font-medium text-gray-900">
                  {formatKg(b.totalKg)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-gray-900">
            Tugas Mendatang
          </h2>
          <div className="max-h-36 divide-y divide-gray-100 overflow-y-auto text-sm">
            {tugasMendatang.length === 0 && (
              <p className="py-4 text-center text-gray-400">
                Tidak ada tugas yang mendatang.
              </p>
            )}
            {tugasMendatang.map((t) => (
              <div key={t.id} className="py-1.5">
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

        <section className="rounded-lg border border-gray-200 bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-gray-900">
            Aktivitas Terbaru
          </h2>
          <ul className="max-h-36 space-y-1.5 overflow-y-auto text-sm">
            {aktivitas.length === 0 && (
              <li className="py-4 text-center text-gray-400">
                Belum ada aktivitas.
              </li>
            )}
            {aktivitas.map((a) => (
              <li key={a.id} className="flex justify-between gap-3">
                <span className="truncate text-gray-700">{a.teks}</span>
                <span className="whitespace-nowrap text-xs text-gray-400">
                  {formatTanggalSingkat(a.tanggal)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="mt-0.5 text-lg font-semibold text-gray-900">
        {value}
      </div>
    </div>
  );
}
