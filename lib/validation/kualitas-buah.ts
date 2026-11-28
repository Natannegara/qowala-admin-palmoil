// Nilai valid untuk kolom kualitasBuah pada ProductionRecord.
// Disimpan sebagai string biasa di database (lihat prisma/schema.prisma),
// validasi nilai dilakukan di sini supaya mudah dipakai ulang di API routes,
// form, dan proses import CSV.

export const KUALITAS_BUAH_VALUES = [
  "mentah",
  "kurang_matang",
  "matang",
  "terlalu_matang",
  "cangkang_kosong",
] as const;

export type KualitasBuah = (typeof KUALITAS_BUAH_VALUES)[number];

export const KUALITAS_BUAH_LABELS: Record<KualitasBuah, string> = {
  mentah: "Mentah",
  kurang_matang: "Kurang Matang",
  matang: "Matang",
  terlalu_matang: "Terlalu Matang",
  cangkang_kosong: "Cangkang Kosong",
};

export function isKualitasBuah(value: unknown): value is KualitasBuah {
  return (
    typeof value === "string" &&
    (KUALITAS_BUAH_VALUES as readonly string[]).includes(value)
  );
}
