# Handoff — Restyle KPI dashboard ala Grafana

Untuk: `senior-js-dev`. Target file: `app/dashboard/page.tsx` (server component, tidak berubah jadi client).
Lihat juga `brief.md` (alasan & temuan data) dan `mockup.html` (tampilan statis, buka di browser).

## Ruang lingkup

- **Fase 1 (implementasikan sekarang):** ganti 4 `StatCard` + 4 kartu pipeline di `app/dashboard/page.tsx`
  dengan satu panel gelap "Stat" ala Grafana. Tidak ada perubahan query/repository.
- **Fase 2 (JANGAN implementasikan dulu):** arc gauge BJR. Kodenya disiapkan di bawah supaya siap pakai,
  tapi beri komentar `// FASE 2 - nonaktif, menunggu konfirmasi ambang BJR dari klien (lihat brief.md)`
  dan jangan render sampai ada keputusan klien (lihat "Pertanyaan terbuka" di `brief.md`).

## 1. Struktur komponen (Fase 1)

```
app/dashboard/page.tsx (server component, tidak berubah)
└── <DashboardKpiPanel />                      ← baru, server component, bisa inline di page.tsx
    ├── <KpiPanelSectionHeader />               ← "Ringkasan Bulan Ini" / "Status Pengiriman · seluruh waktu"
    ├── <KpiStatCell />  × 4                    ← Total Produksi, Pengiriman, BJR, PKS Aktif
    └── <PipelineStatCell /> × 4                ← Terjadwal, Dikirim, Diterima & Ditimbang, Selesai
```

Tidak perlu client component baru untuk Fase 1 (tidak ada interaktivitas, sparkline pakai `<svg>` statis
yang dirender di server langsung dari array angka — bukan Recharts, supaya tetap server component dan
tidak ada flicker `ResponsiveContainer` lebar-nol).

### Props

```ts
// KpiStatCell
type KpiStatCellProps = {
  label: string;               // "Total Produksi Bulan Ini"
  value: string | null;        // null => render state kosong "—". String sudah diformat ("182.450", "23,4", "14", "6")
  unit?: string;                // "kg" — dirender lebih kecil & redup di sebelah value
  caption?: string;             // "per janjang" / "pengiriman tercatat" — opsional, teks kecil di bawah value
  sparkline?: number[];         // opsional, dipakai HANYA untuk Total Produksi (lihat §4)
  emptyCaption?: string;        // default "Belum ada data bulan ini", dipakai saat value === null
};

// PipelineStatCell
type PipelineStatCellProps = {
  label: string;                // "Terjadwal"
  value: number;                // jumlah, 0 adalah nilai sah (bukan kosong)
  accentClassName: string;      // kelas warna garis aksen, lihat §5 (mis. "bg-slate-400")
};
```

## 2. Kelas Tailwind — panel & grid

Bungkus kedua grup (ganti blok "Stat cards" dan "Pipeline pengiriman" yang sekarang) dengan SATU panel:

```tsx
<section className="rounded-lg overflow-hidden bg-slate-700">
  <div className="grid grid-cols-2 gap-px bg-slate-700 lg:grid-cols-4">
    {/* header grup A, col-span penuh */}
    <div className="col-span-2 bg-slate-800 px-3 pt-2 pb-1 lg:col-span-4">
      <span className="text-[11px] font-medium uppercase tracking-wide text-slate-300">
        Ringkasan Bulan Ini
      </span>
    </div>
    {/* 4× KpiStatCell di sini */}

    {/* header grup B */}
    <div className="col-span-2 border-t border-slate-700/60 bg-slate-800 px-3 pt-3 pb-1 lg:col-span-4">
      <span className="text-[11px] font-medium uppercase tracking-wide text-slate-300">
        Status Pengiriman
      </span>
      <span className="text-[11px] text-slate-500"> · seluruh waktu</span>
    </div>
    {/* 4× PipelineStatCell di sini */}
  </div>
</section>
```

Mekanisme "garis pemisah tipis ala Grafana": container `bg-slate-700` + `gap-px`, setiap sel `bg-slate-800`
— gap 1px antar sel otomatis terlihat sebagai garis karena warna container lebih terang sedikit dari sel.
**Jangan** pakai `border` per sel (akan dobel dengan gap dan terlihat tebal).

Breakpoint: `grid-cols-2` di bawah `lg` (360px: 2 kolom × 4 baris per grup), `lg:grid-cols-4` di ≥1024px
(1 baris × 4 kolom per grup). Ini sama dengan pola grid yang sudah dipakai di `page.tsx` saat ini
(`grid-cols-2 gap-3 lg:grid-cols-4`), jadi konsisten dengan breakpoint yang sudah ada di file.

## 3. `KpiStatCell` — markup & kelas persis

```tsx
function KpiStatCell({ label, value, unit, caption, emptyCaption }: KpiStatCellProps) {
  const isEmpty = value === null;
  return (
    <div className="flex min-h-[84px] flex-col justify-center bg-slate-800 p-3">
      <div className="text-[11px] text-slate-300">{label}</div>
      <div
        className={
          isEmpty
            ? "mt-1 text-xl font-bold text-slate-500 lg:text-2xl"
            : "mt-1 text-xl font-bold tabular-nums text-emerald-400 lg:text-2xl"
        }
      >
        {isEmpty ? "—" : value}
        {!isEmpty && unit && (
          <span className="ml-1 text-sm font-medium text-slate-400">{unit}</span>
        )}
      </div>
      {isEmpty ? (
        <div className="mt-0.5 text-[11px] text-slate-500">
          {emptyCaption ?? "Belum ada data bulan ini"}
        </div>
      ) : (
        caption && <div className="mt-0.5 text-[11px] text-slate-400">{caption}</div>
      )}
    </div>
  );
}
```

Catatan kontras (WCAG AA, dicek karena kartu sekarang gelap, bukan putih seperti sebelumnya):
- **Jangan pakai `text-gray-500` / `text-slate-400` yang biasa dipakai di kartu putih** — terlalu gelap di
  atas `bg-slate-800` dan gagal AA. Label kecil pakai **`text-slate-300`** (bukan `slate-400`) supaya ada
  marjin aman di atas 4.5:1 untuk teks kecil 11px.
- Angka besar pakai `text-emerald-400` (sama dengan warna logo "Sawit Tracker" di header) — ini teks besar
  tebal (≥18px bold), ambang AA-nya 3:1, aman.
- State kosong pakai `text-slate-500` (abu netral, sengaja BUKAN merah/kuning — nilai kosong tidak boleh
  terlihat seperti "hasil threshold buruk").

## 4. Sparkline Total Produksi (opsional tapi direkomendasikan, data asli)

`trenProduksi` (6 bulan terakhir) sudah di-fetch di `page.tsx` untuk `TrenProduksiChart`. Reuse array yang
sama untuk sparkline mini di kartu "Total Produksi Bulan Ini" — JANGAN fetch ulang.

```tsx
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
    <svg viewBox="0 0 100 24" className="mt-1 h-5 w-20 text-emerald-400/70" preserveAspectRatio="none">
      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={points} />
    </svg>
  );
}
```
Panggil dengan `values={trenProduksi.map((d) => d.totalKg)}`. Tinggi tetap `h-5` (20px) supaya tidak
menambah tinggi kartu secara berarti (anggaran tinggi no-scroll, lihat §7).

## 5. `PipelineStatCell` — markup & kelas persis

```tsx
const PIPELINE_ACCENT_CLASS: Record<PengirimanStatus, string> = {
  terjadwal: "bg-slate-400",
  dikirim: "bg-blue-400",
  diterima_ditimbang: "bg-amber-400",
  selesai: "bg-emerald-400",
};
// Dipetakan dari warna hue yang SAMA dengan PENGIRIMAN_STATUS_BADGE_CLASS yang sudah ada
// di lib/validation/pengiriman-status.ts, supaya konsisten dengan badge status di halaman lain.

function PipelineStatCell({ label, value, accentClassName }: PipelineStatCellProps) {
  return (
    <div className="min-h-[72px] bg-slate-800 p-3">
      <div className={`mb-2 h-0.5 w-8 rounded-full ${accentClassName}`} />
      <div className="text-xl font-bold tabular-nums text-emerald-400 lg:text-2xl">{value}</div>
      <div className="mt-0.5 text-[11px] text-slate-300">{label}</div>
    </div>
  );
}
```

`value` di sini TIDAK PERNAH jadi "—" walau `0` — `0` kiriman terjadwal itu valid dan berbeda makna dari
"belum ada data bulan ini" (lihat §1 `brief.md`, temuan #3 vs pipeline count yang all-time).

**Rename label section** (perubahan teks, bukan cuma style): judul section yang sekarang
`"Pipeline Pengiriman"` → pindah jadi header grup B `"Status Pengiriman · seluruh waktu"` di dalam panel
(lihat §2), bukan `<h2>` terpisah lagi di luar panel.

## 6. Pemetaan 8 widget ke data yang sudah di-fetch

Tidak ada field/`repository` baru. Pemetaan dari variabel yang sudah ada di `page.tsx`:

| Kartu | value | unit | caption | kosong jika |
|---|---|---|---|---|
| Total Produksi Bulan Ini | `totalProduksiBulanIni.toLocaleString("id-ID")` | `kg` | — (ganti sparkline) | `totalProduksiBulanIni === 0` |
| Pengiriman Bulan Ini | `String(jumlahPengirimanBulanIni)` | — | `pengiriman tercatat` | tidak pernah (0 valid) |
| Rata-rata BJR Bulan Ini | `rataRataBjr.toLocaleString("id-ID",{maximumFractionDigits:2})` | `kg` | `per janjang` | `rataRataBjr === 0` |
| PKS Aktif | `String(jumlahPks)` | — | `pembeli terdaftar` | tidak pernah (0 valid) |
| Terjadwal / Dikirim / Diterima & Ditimbang / Selesai | `pipelineStatus[status] ?? 0` | — | — | tidak pernah |

`formatKg()` yang sudah ada di file masih dipakai untuk format kg di tempat lain; untuk kartu ini pakai
angka tanpa suffix " kg" digabung manual (lihat kolom `unit` di komponen) supaya unit bisa di-style beda
warna/ukuran dari angkanya.

## 7. Anggaran tinggi (no-scroll — commit `94ef137`)

Kartu lama: `p-3` + `text-xl` ≈ tinggi ~56px (stat) / ~54px (pipeline).
Kartu baru Fase 1: `min-h-[84px]` (grup A, karena ada caption/sparkline) dan `min-h-[72px]` (grup B).
**Ini menambah tinggi dashboard total ±60-70px dibanding saat ini.** Setelah pasang, developer WAJIB cek
tinggi halaman penuh di viewport 768px (laptop kecil, bukan hanya 1080p) dan di 360px mobile — jika
dashboard jadi perlu scroll, kurangi dulu `min-h` (ke 72px/64px) sebelum menambah padding section lain.
Jangan tambah tinggi section chart/list di bawahnya untuk mengompensasi; kompromi di panel KPI dulu.

## 8. State yang wajib diimplementasikan

- **Normal** — seperti §3 di atas.
- **Kosong (awal bulan)** — `value={null}` → "—" abu netral + `emptyCaption`. HANYA untuk Total Produksi &
  BJR (lihat §6). Jangan terapkan ke 6 kartu lain.
- **Loading** — `page.tsx` adalah server component dengan `export const dynamic = "force-dynamic"` dan
  `Promise.all`, jadi Next akan pakai `app/dashboard/loading.tsx` (buat kalau belum ada) dengan skeleton
  gelap: `<div className="h-2.5 w-20 animate-pulse rounded bg-slate-700" />` dst., bentuk sel sama seperti
  §2/§3 tapi isi diganti blok abu-abu pulsing. Lihat contoh visual di `mockup.html` bagian "Loading".
- **Error** — karena 8 fetch digabung satu `Promise.all`, kegagalan salah satu akan melempar ke
  `error.tsx` boundary terdekat (buat `app/dashboard/error.tsx` kalau belum ada) — bukan state parsial per
  kartu. Tampilkan banner gelap dengan tombol "Muat ulang" (`reset()` dari Next error boundary), contoh
  kelas di `mockup.html` bagian "Error".
- **Teks panjang / angka besar** — `tabular-nums` + `truncate` tidak perlu untuk angka (sudah dibatasi
  `toLocaleString`), tapi label section & caption pakai `truncate` kalau label pipeline terpanjang
  ("Diterima & Ditimbang") harus tetap satu baris di 360px — sudah dicek muat dengan `text-[11px]` di kolom
  2 (lihat `mockup.html` mobile frame).

## 9. Fase 2 — Arc gauge BJR (siapkan kode, JANGAN aktifkan dulu)

Hanya untuk metrik BJR, karena hanya BJR yang punya skala "baik/kurang baik" yang masuk akal secara agronomi
(lihat `brief.md` §"Tidak direkomendasikan" untuk kenapa 7 metrik lain TIDAK dapat arc gauge).

```tsx
// FASE 2 - nonaktif, menunggu konfirmasi ambang BJR dari klien (lihat design/dashboard-gauge/brief.md)
type BjrBand = { max: number; colorHex: string; label: string };
// PLACEHOLDER — ganti dengan angka yang dikonfirmasi mandor/agronomis sebelum dipakai di produksi
const BJR_SCALE_MIN = 10;
const BJR_SCALE_MAX = 30;
const BJR_BANDS: BjrBand[] = [
  { max: 18, colorHex: "#f87171", label: "Kurang" }, // red-400
  { max: 21, colorHex: "#fbbf24", label: "Sedang" }, // amber-400
  { max: Infinity, colorHex: "#34d399", label: "Baik" }, // emerald-400
];

function bjrBand(value: number): BjrBand {
  return BJR_BANDS.find((b) => value < b.max) ?? BJR_BANDS[BJR_BANDS.length - 1];
}

function BjrArcGauge({ value }: { value: number }) {
  const band = bjrBand(value);
  const clamped = Math.min(Math.max(value, BJR_SCALE_MIN), BJR_SCALE_MAX);
  const fraction = (clamped - BJR_SCALE_MIN) / (BJR_SCALE_MAX - BJR_SCALE_MIN);
  const ARC_LENGTH = 157.08; // π × r(50), setengah lingkaran
  const dashoffset = ARC_LENGTH * (1 - fraction);

  return (
    <div>
      <svg viewBox="0 0 120 68" className="mt-1 h-16 w-full">
        <path d="M10,60 A50,50 0 0 1 110,60" fill="none" stroke="#334155" strokeWidth="10" strokeLinecap="round" />
        <path
          d="M10,60 A50,50 0 0 1 110,60"
          fill="none"
          stroke={band.colorHex}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={ARC_LENGTH}
          strokeDashoffset={dashoffset}
        />
        <text x="60" y="54" textAnchor="middle" fill={band.colorHex} style={{ fontSize: 20, fontWeight: 700 }}>
          {value.toLocaleString("id-ID", { maximumFractionDigits: 1 })}
        </text>
      </svg>
      <div className="-mt-1 flex items-center justify-between text-[10px] text-slate-400">
        <span>{BJR_SCALE_MIN} kg</span>
        <span className="font-medium" style={{ color: band.colorHex }}>{band.label}</span>
        <span>{BJR_SCALE_MAX} kg</span>
      </div>
    </div>
  );
}
```

Ini murni SVG + angka (server component, tidak butuh Recharts/`"use client"`, tidak ada masalah
`ResponsiveContainer` lebar-nol). Kalau nanti dipakai, `BjrArcGauge` menggantikan isi `KpiStatCell` BJR,
sel tetap `min-h-[84px]` / sedikit lebih tinggi (~112px, karena arc + label + skala) — cek ulang anggaran
no-scroll di §7 saat itu diaktifkan.

**Rekomendasi eksplisit: Recharts `RadialBarChart` TIDAK dipakai** untuk kasus ini — akan memaksa
`"use client"` pada komponen yang saat ini server-rendered, menambah bundle JS untuk satu angka statis, dan
versi recharts 3.11 butuh `PolarAngleAxis domain={[0,max]} tick={false}` yang perlu diverifikasi lagi ke
tipe aktual di `node_modules/recharts` — SVG manual di atas lebih murah & cukup untuk kebutuhan ini.

## 10. Kriteria penerimaan (acceptance criteria)

1. 8 widget lama (`StatCard` × 4 + kartu pipeline × 4) diganti satu panel gelap sesuai §2–§5; tidak ada
   lagi kartu putih `bg-white border-gray-200` untuk 8 widget ini.
2. Tidak ada perubahan pada `lib/repositories/*`, `prisma/schema.prisma`, atau query apa pun — murni
   tampilan di `page.tsx` (+ komponen baru kalau dipisah file) memakai data yang sudah di-fetch.
3. Judul "Pipeline Pengiriman" tidak lagi berdiri sendiri — jadi header grup B dengan keterangan
   "· seluruh waktu" di dalam panel.
4. Total Produksi & Rata-rata BJR menampilkan "—" + keterangan kosong saat nilainya `0`; 6 widget lain
   selalu menampilkan angka apa adanya termasuk `0`.
5. Semua label kecil di atas `bg-slate-800` pakai `text-slate-300` (bukan `gray-500`/`slate-400`); lolos
   cek kontras AA manual (bandingkan dengan https://webaim.org/resources/contrastchecker/, target ≥4.5:1
   untuk teks label, ≥3:1 untuk angka besar).
6. `app/dashboard/loading.tsx` dan `app/dashboard/error.tsx` ada dan menampilkan state sesuai §8 (gelap,
   bukan skeleton putih default Next).
7. Tinggi halaman penuh dicek di 360px dan di viewport 1366×768 — kalau butuh scroll vertikal, `min-h` sel
   dikurangi dulu (lihat §7) sebelum commit.
8. Kode Fase 2 (`BjrArcGauge`, `BJR_BANDS`) boleh ada di repo tapi TIDAK dipanggil/dirender di `page.tsx`
   sampai ada keputusan eksplisit lain dari klien/product owner.

## 11. Yang TIDAK termasuk scope ini (dicatat supaya tidak dikerjakan diam-diam)
- Mengubah `buyerRepository.count()` jadi hanya menghitung PKS "aktif" (butuh field baru + keputusan
  produk — lihat pertanyaan terbuka #1 di `brief.md`).
- Mengubah `countByStatus()` jadi scoped ke bulan berjalan (butuh keputusan produk — pertanyaan terbuka #2).
- Menambah field target produksi/pengiriman bulanan (dibutuhkan hanya jika klien tetap ingin gauge
  "progress ke target" — pertanyaan terbuka #4).
