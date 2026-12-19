-- CreateTable
CREATE TABLE "pks_pembeli" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "alamat" TEXT,
    "kontakPerson" TEXT,
    "telepon" TEXT,
    "email" TEXT,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pks_pembeli_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pengiriman_pks" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "tanggalKirim" TIMESTAMP(3) NOT NULL,
    "beratKg" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'terjadwal',
    "nomorSuratJalan" TEXT,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengiriman_pks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tugas" (
    "id" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "deskripsi" TEXT,
    "dueDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'belum_selesai',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tugas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pengiriman_pks_buyerId_idx" ON "pengiriman_pks"("buyerId");

-- CreateIndex
CREATE INDEX "pengiriman_pks_status_idx" ON "pengiriman_pks"("status");

-- CreateIndex
CREATE INDEX "pengiriman_pks_tanggalKirim_idx" ON "pengiriman_pks"("tanggalKirim");

-- AddForeignKey
ALTER TABLE "pengiriman_pks" ADD CONSTRAINT "pengiriman_pks_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "pks_pembeli"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

