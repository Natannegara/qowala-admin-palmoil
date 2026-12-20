import { productionRecordRepository } from "@/lib/repositories/production-record.repository";
import { pengirimanRepository } from "@/lib/repositories/pengiriman.repository";
import { buyerRepository } from "@/lib/repositories/buyer.repository";
import { taskRepository } from "@/lib/repositories/task.repository";
import {
  PENGIRIMAN_STATUS_LABELS,
  PENGIRIMAN_STATUS_VALUES,
  type PengirimanStatus,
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
    <div className="flex h-full flex-col space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
        <p className="text-xs text-gray-500">
          Ringkasan produksi, pengiriman, dan tugas kebun.
        </p>
      </div>

      {/* Ringkasan KPI ala panel Grafana + tren di sampingnya */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[400px_1fr]">
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-gray-200">
          <div className="grid grid-cols-2 gap-px bg-gray-200">
            <div className="col-span-2 bg-white px-3 pb-1 pt-2">
              <span className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
                Ringkasan Bulan Ini
              </span>
            </div>
            <KpiStatCell
              label="Total Produksi Bulan Ini"
              value={
                totalProduksiBulanIni === 0
                  ? null
                  : totalProduksiBulanIni.toLocaleString("id-ID")
              }
              unit="kg"
              sparkline={trenProduksi.map((d) => d.totalKg)}
            />
            <KpiStatCell
              label="Pengiriman Bulan Ini"
              value={String(jumlahPengirimanBulanIni)}
              caption="pengiriman tercatat"
            />
            <KpiStatCell
              label="Rata-rata BJR Bulan Ini"
              value={
                rataRataBjr === 0
                  ? null
                  : rataRataBjr.toLocaleString("id-ID", {
                      maximumFractionDigits: 2,
                    })
              }
              unit="kg"
              caption="per janjang"
            />
            <KpiStatCell
              label="PKS Aktif"
              value={String(jumlahPks)}
              caption="pembeli terdaftar"
            />

            <div className="col-span-2 border-t border-gray-200 bg-white px-3 pb-1 pt-3">
              <span className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
                Status Pengiriman
              </span>
              <span className="text-[11px] text-gray-400">
                {" "}
                · seluruh waktu
              </span>
            </div>
            {PENGIRIMAN_STATUS_VALUES.map((status) => (
              <PipelineStatCell
                key={status}
                label={PENGIRIMAN_STATUS_LABELS[status]}
                value={pipelineStatus[status] ?? 0}
                accentClassName={PIPELINE_ACCENT_CLASS[status]}
              />
            ))}
          </div>
        </section>

        <div className="space-y-4">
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
      </div>

      {/* Produksi per blok, tugas mendatang & aktivitas terbaru */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="flex flex-col rounded-lg border border-gray-200 bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-gray-900">
            Produksi per Blok
          </h2>
          <div className="flex-1 divide-y divide-gray-100 overflow-y-auto text-sm">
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
                <span className="font-medium tabular-nums text-gray-900">
                  {formatKg(b.totalKg)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col rounded-lg border border-gray-200 bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-gray-900">
            Tugas Mendatang
          </h2>
          <div className="flex-1 divide-y divide-gray-100 overflow-y-auto text-sm">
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

        <section className="flex flex-col rounded-lg border border-gray-200 bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-gray-900">
            Aktivitas Terbaru
          </h2>
          <ul className="flex-1 space-y-1.5 overflow-y-auto text-sm">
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

const PIPELINE_ACCENT_CLASS: Record<PengirimanStatus, string> = {
  terjadwal: "bg-gray-300",
  dikirim: "bg-blue-500",
  diterima_ditimbang: "bg-amber-500",
  selesai: "bg-green-600",
};

function KpiStatCell({
  label,
  value,
  unit,
  caption,
  sparkline,
  emptyCaption,
}: {
  label: string;
  value: string | null;
  unit?: string;
  caption?: string;
  sparkline?: number[];
  emptyCaption?: string;
}) {
  const isEmpty = value === null;
  return (
    <div className="flex min-h-[84px] flex-col justify-center bg-white p-3">
      <div className="text-[11px] text-gray-500">{label}</div>
      <div
        className={
          isEmpty
            ? "mt-1 text-xl font-bold text-gray-300 lg:text-2xl"
            : "mt-1 text-xl font-bold tabular-nums text-gray-900 lg:text-2xl"
        }
      >
        {isEmpty ? "—" : value}
        {!isEmpty && unit && (
          <span className="ml-1 text-sm font-medium text-gray-400">
            {unit}
          </span>
        )}
      </div>
      {isEmpty ? (
        <div className="mt-0.5 text-[11px] text-gray-400">
          {emptyCaption ?? "Belum ada data bulan ini"}
        </div>
      ) : sparkline ? (
        <Sparkline values={sparkline} />
      ) : (
        caption && (
          <div className="mt-0.5 text-[11px] text-gray-400">{caption}</div>
        )
      )}
    </div>
  );
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 24 - ((v - min) / range) * 24;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg
      viewBox="0 0 100 24"
      className="mt-1 h-5 w-20 text-green-600/70"
      preserveAspectRatio="none"
    >
      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={points} />
    </svg>
  );
}

function PipelineStatCell({
  label,
  value,
  accentClassName,
}: {
  label: string;
  value: number;
  accentClassName: string;
}) {
  return (
    <div className="min-h-[72px] bg-white p-3">
      <div className={`mb-2 h-0.5 w-8 rounded-full ${accentClassName}`} />
      <div className="text-xl font-bold tabular-nums text-gray-900 lg:text-2xl">
        {value}
      </div>
      <div className="mt-0.5 text-[11px] text-gray-500">{label}</div>
    </div>
  );
}

// FASE 2 - nonaktif, menunggu konfirmasi ambang BJR dari klien
// (lihat design/dashboard-gauge/brief.md). Disiapkan tapi belum dirender
// di mana pun; BjrArcGauge menggantikan isi KpiStatCell BJR jika diaktifkan.
type BjrBand = { max: number; colorHex: string; label: string };
const BJR_SCALE_MIN = 10;
const BJR_SCALE_MAX = 30;
const BJR_BANDS: BjrBand[] = [
  { max: 18, colorHex: "#f87171", label: "Kurang" },
  { max: 21, colorHex: "#fbbf24", label: "Sedang" },
  { max: Infinity, colorHex: "#34d399", label: "Baik" },
];

function bjrBand(value: number): BjrBand {
  return BJR_BANDS.find((b) => value < b.max) ?? BJR_BANDS[BJR_BANDS.length - 1];
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- disiapkan untuk Fase 2
function BjrArcGauge({ value }: { value: number }) {
  const band = bjrBand(value);
  const clamped = Math.min(Math.max(value, BJR_SCALE_MIN), BJR_SCALE_MAX);
  const fraction = (clamped - BJR_SCALE_MIN) / (BJR_SCALE_MAX - BJR_SCALE_MIN);
  const ARC_LENGTH = 157.08;
  const dashoffset = ARC_LENGTH * (1 - fraction);

  return (
    <div>
      <svg viewBox="0 0 120 68" className="mt-1 h-16 w-full">
        <path
          d="M10,60 A50,50 0 0 1 110,60"
          fill="none"
          stroke="#334155"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M10,60 A50,50 0 0 1 110,60"
          fill="none"
          stroke={band.colorHex}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={ARC_LENGTH}
          strokeDashoffset={dashoffset}
        />
        <text
          x="60"
          y="54"
          textAnchor="middle"
          fill={band.colorHex}
          style={{ fontSize: 20, fontWeight: 700 }}
        >
          {value.toLocaleString("id-ID", { maximumFractionDigits: 1 })}
        </text>
      </svg>
      <div className="-mt-1 flex items-center justify-between text-[10px] text-slate-400">
        <span>{BJR_SCALE_MIN} kg</span>
        <span className="font-medium" style={{ color: band.colorHex }}>
          {band.label}
        </span>
        <span>{BJR_SCALE_MAX} kg</span>
      </div>
    </div>
  );
}
