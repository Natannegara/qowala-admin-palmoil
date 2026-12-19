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
  /** Total beratTotalKg untuk bulan kalender berjalan. */
  sumBeratBulanIni(): Promise<number>;
  /** Rata-rata bjrKg untuk bulan kalender berjalan. */
  rataRataBjrBulanIni(): Promise<number>;
  /** Total beratTotalKg per bulan, N bulan terakhir (termasuk bulan ini). */
  trenProduksiBulanan(
    jumlahBulan: number,
  ): Promise<{ bulan: string; totalKg: number }[]>;
  /** Jumlah record per nilai kualitasBuah. */
  distribusiKualitasBuah(): Promise<Record<string, number>>;
  /** Total beratTotalKg per blok. */
  totalPerBlok(): Promise<{ blok: string; totalKg: number }[]>;
  /** Record terbaru (by createdAt desc), dipakai feed aktivitas dashboard. */
  findRecent(limit: number): Promise<ProductionRecord[]>;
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

  async sumBeratBulanIni(): Promise<number> {
    const { start, end } = this.rentangBulanIni();
    const result = await prisma.productionRecord.aggregate({
      where: { tanggal: { gte: start, lt: end } },
      _sum: { beratTotalKg: true },
    });
    return result._sum.beratTotalKg ?? 0;
  }

  async rataRataBjrBulanIni(): Promise<number> {
    const { start, end } = this.rentangBulanIni();
    const result = await prisma.productionRecord.aggregate({
      where: { tanggal: { gte: start, lt: end } },
      _avg: { bjrKg: true },
    });
    return result._avg.bjrKg ?? 0;
  }

  async trenProduksiBulanan(
    jumlahBulan: number,
  ): Promise<{ bulan: string; totalKg: number }[]> {
    const now = new Date();
    const bulanList: { key: string; start: Date; end: Date }[] = [];

    for (let i = jumlahBulan - 1; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
      bulanList.push({ key, start, end });
    }

    const awal = bulanList[0]?.start ?? now;
    const akhir = bulanList[bulanList.length - 1]?.end ?? now;

    const records = await prisma.productionRecord.findMany({
      where: { tanggal: { gte: awal, lt: akhir } },
      select: { tanggal: true, beratTotalKg: true },
    });

    return bulanList.map(({ key, start, end }) => {
      const totalKg = records
        .filter((r) => r.tanggal >= start && r.tanggal < end)
        .reduce((sum, r) => sum + r.beratTotalKg, 0);
      return { bulan: key, totalKg };
    });
  }

  async distribusiKualitasBuah(): Promise<Record<string, number>> {
    const grouped = await prisma.productionRecord.groupBy({
      by: ["kualitasBuah"],
      _count: { kualitasBuah: true },
    });

    const result: Record<string, number> = {};
    for (const row of grouped) {
      result[row.kualitasBuah] = row._count.kualitasBuah;
    }
    return result;
  }

  async totalPerBlok(): Promise<{ blok: string; totalKg: number }[]> {
    const grouped = await prisma.productionRecord.groupBy({
      by: ["blok"],
      _sum: { beratTotalKg: true },
      orderBy: { blok: "asc" },
    });

    return grouped.map((row) => ({
      blok: row.blok,
      totalKg: row._sum.beratTotalKg ?? 0,
    }));
  }

  async findRecent(limit: number): Promise<ProductionRecord[]> {
    return prisma.productionRecord.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  private rentangBulanIni(): { start: Date; end: Date } {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return { start, end };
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
