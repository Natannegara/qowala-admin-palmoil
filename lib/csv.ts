import type { ProductionRecord } from "@prisma/client";
import type { ProductionRecordInput } from "@/lib/repositories/production-record.repository";
import { isKualitasBuah, KUALITAS_BUAH_VALUES } from "@/lib/validation/kualitas-buah";

// Mapping kolom CSV <-> field ProductionRecord.
// Header dalam Bahasa Indonesia supaya mudah dibaca & diisi oleh staff non-IT.
export const CSV_COLUMNS = [
  { key: "tanggal", header: "Tanggal" },
  { key: "blok", header: "Blok" },
  { key: "pemanen", header: "Pemanen" },
  { key: "mandor", header: "Mandor" },
  { key: "jumlahTbs", header: "Jumlah TBS" },
  { key: "jumlahJanjang", header: "Jumlah Janjang" },
  { key: "beratTotalKg", header: "Berat Total (Kg)" },
  { key: "brondolanKg", header: "Brondolan (Kg)" },
  { key: "bjrKg", header: "BJR (Kg)" },
  { key: "kualitasBuah", header: "Kualitas Buah" },
  { key: "nomorKendaraan", header: "Nomor Kendaraan" },
  { key: "tujuanTph", header: "Tujuan TPH/PKS" },
  { key: "waktuTiba", header: "Waktu Tiba" },
  { key: "pks", header: "PKS" },
  { key: "keraniPanen", header: "Kerani Panen" },
  { key: "catatan", header: "Catatan" },
] as const;

// Kolom wajib diisi saat import (field lain opsional / dihitung otomatis).
const REQUIRED_IMPORT_COLUMNS = [
  "tanggal",
  "blok",
  "pemanen",
  "mandor",
  "jumlahTbs",
  "jumlahJanjang",
  "beratTotalKg",
  "kualitasBuah",
] as const;

function formatDate(date: Date | null): string {
  if (!date) return "";
  return date.toISOString();
}

export function recordToCsvRow(record: ProductionRecord): Record<string, string> {
  const row: Record<string, string> = {};
  for (const col of CSV_COLUMNS) {
    const value = record[col.key as keyof ProductionRecord];
    if (value instanceof Date) {
      row[col.header] = formatDate(value);
    } else if (value === null || value === undefined) {
      row[col.header] = "";
    } else {
      row[col.header] = String(value);
    }
  }
  return row;
}

export function csvHeaders(): string[] {
  return CSV_COLUMNS.map((c) => c.header);
}

export type ParsedCsvRowResult =
  | { success: true; data: ProductionRecordInput }
  | { success: false; error: string };

// Terima satu baris CSV (dalam bentuk object header->value, hasil papaparse
// dengan `header: true`) dan ubah jadi ProductionRecordInput, atau error
// kalau ada kolom wajib yang kosong / tidak valid.
export function parseCsvRow(
  row: Record<string, string>,
  rowNumber: number,
): ParsedCsvRowResult {
  // Terima baik header Bahasa Indonesia (hasil export) maupun nama field
  // mentah (key), supaya file yang dibuat manual oleh user juga bisa dibaca.
  const getValue = (key: (typeof CSV_COLUMNS)[number]["key"]) => {
    const col = CSV_COLUMNS.find((c) => c.key === key)!;
    const raw = row[col.header] ?? row[key] ?? "";
    return typeof raw === "string" ? raw.trim() : String(raw ?? "").trim();
  };

  for (const key of REQUIRED_IMPORT_COLUMNS) {
    if (getValue(key) === "") {
      return {
        success: false,
        error: `Baris ${rowNumber}: kolom wajib "${key}" kosong`,
      };
    }
  }

  const tanggalRaw = getValue("tanggal");
  const tanggal = new Date(tanggalRaw);
  if (Number.isNaN(tanggal.getTime())) {
    return {
      success: false,
      error: `Baris ${rowNumber}: tanggal "${tanggalRaw}" tidak valid`,
    };
  }

  const jumlahTbs = Number(getValue("jumlahTbs"));
  const jumlahJanjang = Number(getValue("jumlahJanjang"));
  const beratTotalKg = Number(getValue("beratTotalKg"));
  const brondolanKgRaw = getValue("brondolanKg");
  const brondolanKg = brondolanKgRaw === "" ? 0 : Number(brondolanKgRaw);

  if (
    !Number.isFinite(jumlahTbs) ||
    !Number.isFinite(jumlahJanjang) ||
    !Number.isFinite(beratTotalKg) ||
    !Number.isFinite(brondolanKg)
  ) {
    return {
      success: false,
      error: `Baris ${rowNumber}: ada nilai angka yang tidak valid (Jumlah TBS/Jumlah Janjang/Berat Total/Brondolan)`,
    };
  }

  const kualitasBuahRaw = getValue("kualitasBuah");
  if (!isKualitasBuah(kualitasBuahRaw)) {
    return {
      success: false,
      error: `Baris ${rowNumber}: kualitas buah "${kualitasBuahRaw}" tidak valid. Gunakan salah satu: ${KUALITAS_BUAH_VALUES.join(", ")}`,
    };
  }

  const waktuTibaRaw = getValue("waktuTiba");
  let waktuTiba: Date | null = null;
  if (waktuTibaRaw !== "") {
    const parsed = new Date(waktuTibaRaw);
    if (Number.isNaN(parsed.getTime())) {
      return {
        success: false,
        error: `Baris ${rowNumber}: waktu tiba "${waktuTibaRaw}" tidak valid`,
      };
    }
    waktuTiba = parsed;
  }

  return {
    success: true,
    data: {
      tanggal,
      blok: getValue("blok"),
      pemanen: getValue("pemanen"),
      mandor: getValue("mandor"),
      jumlahTbs,
      jumlahJanjang,
      beratTotalKg,
      brondolanKg,
      kualitasBuah: kualitasBuahRaw,
      nomorKendaraan: getValue("nomorKendaraan") || null,
      tujuanTph: getValue("tujuanTph") || null,
      waktuTiba,
      pks: getValue("pks") || null,
      keraniPanen: getValue("keraniPanen") || null,
      catatan: getValue("catatan") || null,
    },
  };
}
