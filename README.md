# Sawit Tracker

Web app internal untuk pencatatan produksi/panen kebun kelapa sawit. Dipakai
oleh admin & staff non-IT untuk mencatat hasil panen harian, serta
export/import data dalam format CSV.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Prisma ORM + Postgres (Supabase)
- NextAuth.js (Auth.js) v5 — Credentials provider, session JWT
- Deploy target: Vercel (serverless)

## Fitur

- Login (username + password)
- Dashboard dengan kartu navigasi menu
- Pencatatan Produksi: lihat daftar, tambah, ubah, hapus record panen
- Export data ke CSV
- Import data dari CSV (divalidasi & di-insert secara batch per 50 baris)

## Setup development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Salin `.env.example` menjadi `.env` dan isi nilainya:
   - `DATABASE_URL` & `DIRECT_URL` — dari Supabase Project Settings > Database
     (lihat komentar di `.env.example` untuk detail port/mode yang tepat).
   - `NEXTAUTH_SECRET` — generate dengan `openssl rand -base64 32`.
   - `NEXTAUTH_URL` — `http://localhost:3000` untuk lokal.

3. Jalankan migration (butuh koneksi Supabase yang valid):

   ```bash
   npx prisma migrate dev --name init
   ```

4. Isi data awal (1 user admin + 5 contoh pencatatan panen):

   ```bash
   npm run prisma:seed
   ```

   User default: `admin` / `admin123` — **ganti password ini setelah deploy**.

5. Jalankan dev server:

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000).

## Struktur kode penting

- `prisma/schema.prisma` — skema database.
- `lib/repositories/` — layer abstraksi akses data (repository pattern).
  Semua API route & server action mengakses database lewat layer ini, bukan
  memanggil Prisma Client langsung.
- `auth.config.ts` — konfigurasi NextAuth yang edge-safe, dipakai oleh
  `middleware.ts`.
- `auth.ts` — konfigurasi NextAuth penuh (Credentials + bcrypt + Prisma),
  dipakai oleh API routes / server actions yang jalan di Node.js runtime.
- `app/api/produksi/` — REST API untuk data pencatatan produksi (CRUD,
  export CSV, import CSV).

## Deploy ke Vercel

1. Push repo ini ke GitHub/GitLab/Bitbucket.
2. Import project di Vercel.
3. Set environment variables di Vercel dashboard (Project Settings >
   Environment Variables): `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`,
   `NEXTAUTH_URL` (isi dengan domain Vercel-nya).
4. Deploy. `prisma generate` otomatis jalan lewat script `postinstall`.
5. Jalankan migration & seed terhadap database production dari lokal
   (dengan `DATABASE_URL`/`DIRECT_URL` production di `.env`) sebelum atau
   setelah deploy pertama.
