-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'admin',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pencatatan_panen" (
    "id" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "blok" TEXT NOT NULL,
    "pemanen" TEXT NOT NULL,
    "mandor" TEXT NOT NULL,
    "jumlahTbs" INTEGER NOT NULL,
    "jumlahJanjang" INTEGER NOT NULL,
    "beratTotalKg" DOUBLE PRECISION NOT NULL,
    "brondolanKg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "bjrKg" DOUBLE PRECISION NOT NULL,
    "kualitasBuah" TEXT NOT NULL,
    "nomorKendaraan" TEXT,
    "tujuanTph" TEXT,
    "waktuTiba" TIMESTAMP(3),
    "pks" TEXT,
    "keraniPanen" TEXT,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pencatatan_panen_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "pencatatan_panen_tanggal_idx" ON "pencatatan_panen"("tanggal");

-- CreateIndex
CREATE INDEX "pencatatan_panen_blok_idx" ON "pencatatan_panen"("blok");
