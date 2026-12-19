import { prisma } from "@/lib/prisma";
import type { Buyer, Prisma } from "@prisma/client";

export type BuyerInput = {
  nama: string;
  alamat?: string | null;
  kontakPerson?: string | null;
  telepon?: string | null;
  email?: string | null;
  catatan?: string | null;
};

/**
 * Abstraksi akses data untuk Buyer ("PKS Pembeli").
 * Semua API routes & server actions HARUS lewat interface ini, jangan
 * memanggil `prisma.buyer` langsung — supaya implementasi (misal menambah
 * caching layer) bisa diganti di satu tempat saja.
 */
export interface BuyerRepository {
  findAll(): Promise<Buyer[]>;
  findById(id: string): Promise<Buyer | null>;
  create(data: BuyerInput): Promise<Buyer>;
  update(id: string, data: BuyerInput): Promise<Buyer>;
  delete(id: string): Promise<void>;
  /** Jumlah PKS yang terdaftar, dipakai widget "PKS Aktif" di dashboard. */
  count(): Promise<number>;
}

export class PrismaBuyerRepository implements BuyerRepository {
  async findAll(): Promise<Buyer[]> {
    return prisma.buyer.findMany({ orderBy: { nama: "asc" } });
  }

  async findById(id: string): Promise<Buyer | null> {
    return prisma.buyer.findUnique({ where: { id } });
  }

  async create(data: BuyerInput): Promise<Buyer> {
    return prisma.buyer.create({ data: this.toPayload(data) });
  }

  async update(id: string, data: BuyerInput): Promise<Buyer> {
    return prisma.buyer.update({
      where: { id },
      data: this.toPayload(data),
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.buyer.delete({ where: { id } });
  }

  async count(): Promise<number> {
    return prisma.buyer.count();
  }

  private toPayload(data: BuyerInput): Prisma.BuyerCreateInput {
    return {
      nama: data.nama,
      alamat: data.alamat ?? null,
      kontakPerson: data.kontakPerson ?? null,
      telepon: data.telepon ?? null,
      email: data.email ?? null,
      catatan: data.catatan ?? null,
    };
  }
}

// Instance singleton dipakai di semua API routes / server actions.
export const buyerRepository: BuyerRepository = new PrismaBuyerRepository();
