// Nilai valid untuk kolom status pada Pengiriman.
// Disimpan sebagai string biasa di database (lihat prisma/schema.prisma),
// validasi nilai dilakukan di sini supaya mudah dipakai ulang di API routes
// dan komponen UI.

export const PENGIRIMAN_STATUS_VALUES = [
  "terjadwal",
  "dikirim",
  "diterima_ditimbang",
  "selesai",
] as const;

export type PengirimanStatus = (typeof PENGIRIMAN_STATUS_VALUES)[number];

export const PENGIRIMAN_STATUS_LABELS: Record<PengirimanStatus, string> = {
  terjadwal: "Terjadwal",
  dikirim: "Dikirim",
  diterima_ditimbang: "Diterima & Ditimbang",
  selesai: "Selesai",
};

export const PENGIRIMAN_STATUS_BADGE_CLASS: Record<PengirimanStatus, string> =
  {
    terjadwal: "bg-gray-100 text-gray-700",
    dikirim: "bg-blue-100 text-blue-700",
    diterima_ditimbang: "bg-amber-100 text-amber-700",
    selesai: "bg-green-100 text-green-700",
  };

export function isPengirimanStatus(
  value: unknown,
): value is PengirimanStatus {
  return (
    typeof value === "string" &&
    (PENGIRIMAN_STATUS_VALUES as readonly string[]).includes(value)
  );
}
