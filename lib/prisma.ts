import { PrismaClient } from "@prisma/client";

// Hindari membuat banyak instance PrismaClient saat hot-reload di development
// (pola standar Next.js + Prisma).
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// connection_limit & pool_timeout DIPAKSA dari kode (bukan dari env var),
// supaya nilainya tidak perlu diubah manual tiap deploy/environment.
// connection_limit=1 (nilai umum di contoh Supabase+Prisma+Vercel) terlalu
// kecil untuk halaman yang menjalankan banyak query Prisma paralel (mis.
// dashboard dengan Promise.all) — menyebabkan "Timed out fetching a new
// connection from the connection pool" di production/serverless.
function buildDatabaseUrl(): string {
  const base = process.env.DATABASE_URL;
  if (!base) {
    throw new Error("DATABASE_URL belum di-set");
  }
  const url = new URL(base);
  url.searchParams.set("connection_limit", "5");
  url.searchParams.set("pool_timeout", "20");
  return url.toString();
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url: buildDatabaseUrl() } },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
