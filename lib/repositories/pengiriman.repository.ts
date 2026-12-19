import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { PENGIRIMAN_STATUS_VALUES } from "@/lib/validation/pengiriman-status";

export type PengirimanWithBuyer = Prisma.PengirimanGetPayload<{
  include: { buyer: true };
}>;

export type PengirimanInput = {
  buyerId: string;
  tanggalKirim: Date;
  beratKg: number;
  status?: string;
  nomorSuratJalan?: string | null;
  catatan?: string | null;
};

/**
 * Abstraksi akses data untuk Pengiriman ("Pengiriman ke PKS").
 * Semua API routes & server actions HARUS lewat interface ini, jangan
 * memanggil `prisma.pengiriman` langsung — supaya implementasi (misal
 * menambah caching layer) bisa diganti di satu tempat saja.
 */
export interface PengirimanRepository {
  findAll(): Promise<PengirimanWithBuyer[]>;
  findById(id: string): Promise<PengirimanWithBuyer | null>;
  create(data: PengirimanInput): Promise<PengirimanWithBuyer>;
  update(id: string, data: PengirimanInput): Promise<PengirimanWithBuyer>;
  updateStatus(id: string, status: string): Promise<PengirimanWithBuyer>;
  delete(id: string): Promise<void>;
  /** Jumlah pengiriman per status, dipakai widget pipeline di dashboard. */
  countByStatus(): Promise<Record<string, number>>;
  /** Jumlah pengiriman yang dibuat di bulan berjalan. */
  countThisMonth(): Promise<number>;
  /** Pengiriman terbaru (by createdAt desc), dipakai feed aktivitas dashboard. */
  findRecent(limit: number): Promise<PengirimanWithBuyer[]>;
}

export class PrismaPengirimanRepository implements PengirimanRepository {
  async findAll(): Promise<PengirimanWithBuyer[]> {
    return prisma.pengiriman.findMany({
      include: { buyer: true },
      orderBy: { tanggalKirim: "desc" },
    });
  }

  async findById(id: string): Promise<PengirimanWithBuyer | null> {
    return prisma.pengiriman.findUnique({
      where: { id },
      include: { buyer: true },
    });
  }

  async create(data: PengirimanInput): Promise<PengirimanWithBuyer> {
    return prisma.pengiriman.create({
      data: this.toCreateInput(data),
      include: { buyer: true },
    });
  }

  async update(id: string, data: PengirimanInput): Promise<PengirimanWithBuyer> {
    return prisma.pengiriman.update({
      where: { id },
      data: this.toCreateInput(data),
      include: { buyer: true },
    });
  }

  async updateStatus(id: string, status: string): Promise<PengirimanWithBuyer> {
    return prisma.pengiriman.update({
      where: { id },
      data: { status },
      include: { buyer: true },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.pengiriman.delete({ where: { id } });
  }

  async countByStatus(): Promise<Record<string, number>> {
    const grouped = await prisma.pengiriman.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    const result: Record<string, number> = {};
    for (const status of PENGIRIMAN_STATUS_VALUES) {
      result[status] = 0;
    }
    for (const row of grouped) {
      result[row.status] = row._count.status;
    }
    return result;
  }

  async countThisMonth(): Promise<number> {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    return prisma.pengiriman.count({
      where: { tanggalKirim: { gte: start, lt: end } },
    });
  }

  async findRecent(limit: number): Promise<PengirimanWithBuyer[]> {
    return prisma.pengiriman.findMany({
      include: { buyer: true },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  private toCreateInput(data: PengirimanInput): Prisma.PengirimanCreateInput {
    return {
      buyer: { connect: { id: data.buyerId } },
      tanggalKirim: data.tanggalKirim,
      beratKg: data.beratKg,
      status: data.status ?? "terjadwal",
      nomorSuratJalan: data.nomorSuratJalan ?? null,
      catatan: data.catatan ?? null,
    };
  }
}

// Instance singleton dipakai di semua API routes / server actions.
export const pengirimanRepository: PengirimanRepository =
  new PrismaPengirimanRepository();
