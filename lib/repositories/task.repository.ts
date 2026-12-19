import { prisma } from "@/lib/prisma";
import type { Task, Prisma } from "@prisma/client";

export type TaskInput = {
  judul: string;
  deskripsi?: string | null;
  dueDate?: Date | null;
  status?: string;
};

/**
 * Abstraksi akses data untuk Task ("Tugas").
 * Semua API routes & server actions HARUS lewat interface ini, jangan
 * memanggil `prisma.task` langsung — supaya implementasi (misal menambah
 * caching layer) bisa diganti di satu tempat saja.
 */
export interface TaskRepository {
  findAll(): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  /** Task dengan status belum_selesai, diurutkan dueDate paling dekat. */
  findUpcoming(limit: number): Promise<Task[]>;
  create(data: TaskInput): Promise<Task>;
  update(id: string, data: TaskInput): Promise<Task>;
  delete(id: string): Promise<void>;
}

export class PrismaTaskRepository implements TaskRepository {
  async findAll(): Promise<Task[]> {
    return prisma.task.findMany({
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    });
  }

  async findById(id: string): Promise<Task | null> {
    return prisma.task.findUnique({ where: { id } });
  }

  async findUpcoming(limit: number): Promise<Task[]> {
    return prisma.task.findMany({
      where: { status: "belum_selesai" },
      orderBy: { dueDate: "asc" },
      take: limit,
    });
  }

  async create(data: TaskInput): Promise<Task> {
    return prisma.task.create({ data: this.toPayload(data) });
  }

  async update(id: string, data: TaskInput): Promise<Task> {
    return prisma.task.update({ where: { id }, data: this.toPayload(data) });
  }

  async delete(id: string): Promise<void> {
    await prisma.task.delete({ where: { id } });
  }

  private toPayload(data: TaskInput): Prisma.TaskCreateInput {
    return {
      judul: data.judul,
      deskripsi: data.deskripsi ?? null,
      dueDate: data.dueDate ?? null,
      status: data.status ?? "belum_selesai",
    };
  }
}

// Instance singleton dipakai di semua API routes / server actions.
export const taskRepository: TaskRepository = new PrismaTaskRepository();
