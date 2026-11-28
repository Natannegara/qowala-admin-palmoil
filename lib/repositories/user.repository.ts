import { prisma } from "@/lib/prisma";
import type { User } from "@prisma/client";

export type CreateUserInput = {
  username: string;
  passwordHash: string;
  name: string;
  role?: string;
};

/**
 * Abstraksi akses data untuk User. Dipakai terutama oleh NextAuth
 * `authorize()` lewat findByUsername(), supaya auth config tidak perlu
 * tahu detail Prisma.
 */
export interface UserRepository {
  findByUsername(username: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(data: CreateUserInput): Promise<User>;
}

export class PrismaUserRepository implements UserRepository {
  async findByUsername(username: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { username } });
  }

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  async create(data: CreateUserInput): Promise<User> {
    return prisma.user.create({
      data: {
        username: data.username,
        passwordHash: data.passwordHash,
        name: data.name,
        role: data.role ?? "admin",
      },
    });
  }
}

export const userRepository: UserRepository = new PrismaUserRepository();
