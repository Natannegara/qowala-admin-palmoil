import { prisma } from "@/lib/prisma";
import type { ProductionRecord, Prisma } from "@prisma/client";

// Data yang dibutuhkan untuk membuat / mengubah record.
// bjrKg TIDAK diminta dari caller — dihitung otomatis di layer repository
// dari beratTotalKg / jumlahJanjang supaya konsisten di semua jalur masuk
// data (form, API, import CSV).
export type ProductionRecordInput = {
  tanggal: Date;
  blok: string;
  pemanen: string;
  mandor: string;
  jumlahTbs: number;
  jumlahJanjang: number;
  beratTotalKg: number;
  brondolanKg?: number;
  kualitasBuah: string;
  nomorKendaraan?: string | null;
  tujuanTph?: string | null;
  waktuTiba?: Date | null;
  pks?: string | null;
  keraniPanen?: string | null;
  catatan?: string | null;
};

function hitungBjrKg(beratTotalKg: number, jumlahJanjang: number): number {
  if (!jumlahJanjang || jumlahJanjang <= 0) return 0;
  return beratTotalKg / jumlahJanjang;
}

/**
 * Abstraksi akses data untuk ProductionRecord ("pencatatan panen").
 * Semua API routes & server actions HARUS lewat interface ini, jangan
 * memanggil `prisma.productionRecord` langsung — supaya implementasi
 * (misal menambah caching layer) bisa diganti di satu tempat saja.
 */
export interface ProductionRecordRepository {
  findAll(): Promise<ProductionRecord[]>;
  findById(id: string): Promise<ProductionRecord | null>;
  create(data: ProductionRecordInput): Promise<ProductionRecord>;
  update(id: string, data: ProductionRecordInput): Promise<ProductionRecord>;
  delete(id: string): Promise<void>;
  /** Insert banyak record sekaligus, dipakai oleh fitur import CSV. */
  createMany(data: ProductionRecordInput[]): Promise<number>;
}

export class PrismaProductionRecordRepository
  implements ProductionRecordRepository
{
  async findAll(): Promise<ProductionRecord[]> {
    return prisma.productionRecord.findMany({
      orderBy: { tanggal: "desc" },
    });
  }

  async findById(id: string): Promise<ProductionRecord | null> {
    return prisma.productionRecord.findUnique({ where: { id } });
  }

  async create(data: ProductionRecordInput): Promise<ProductionRecord> {
    const payload = this.toCreateInput(data);
    return prisma.productionRecord.create({ data: payload });
  }

  async update(
    id: string,
    data: ProductionRecordInput,
  ): Promise<ProductionRecord> {
    const payload = this.toCreateInput(data);
    return prisma.productionRecord.update({ where: { id }, data: payload });
  }

  async delete(id: string): Promise<void> {
    await prisma.productionRecord.delete({ where: { id } });
  }

  async createMany(data: ProductionRecordInput[]): Promise<number> {
    if (data.length === 0) return 0;
    const payloads = data.map((d) => this.toCreateInput(d));
    const result = await prisma.productionRecord.createMany({
      data: payloads,
    });
    return result.count;
  }

  private toCreateInput(
    data: ProductionRecordInput,
  ): Prisma.ProductionRecordCreateInput {
    return {
      tanggal: data.tanggal,
      blok: data.blok,
      pemanen: data.pemanen,
      mandor: data.mandor,
      jumlahTbs: data.jumlahTbs,
      jumlahJanjang: data.jumlahJanjang,
      beratTotalKg: data.beratTotalKg,
      brondolanKg: data.brondolanKg ?? 0,
      bjrKg: hitungBjrKg(data.beratTotalKg, data.jumlahJanjang),
      kualitasBuah: data.kualitasBuah,
      nomorKendaraan: data.nomorKendaraan ?? null,
      tujuanTph: data.tujuanTph ?? null,
      waktuTiba: data.waktuTiba ?? null,
      pks: data.pks ?? null,
      keraniPanen: data.keraniPanen ?? null,
      catatan: data.catatan ?? null,
    };
  }
}

// Instance singleton dipakai di semua API routes / server actions.
// Kalau nanti butuh implementasi lain (misal dengan cache), cukup ganti
// baris ini.
export const productionRecordRepository: ProductionRecordRepository =
  new PrismaProductionRecordRepository();
