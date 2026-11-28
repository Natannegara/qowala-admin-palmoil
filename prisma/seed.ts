import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      passwordHash,
      name: "Administrator",
      role: "admin",
    },
  });

  console.log("User admin siap (username: admin, password: admin123)");

  const today = new Date();
  function daysAgo(n: number, hour: number, minute: number) {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    d.setHours(hour, minute, 0, 0);
    return d;
  }

  const sampleRecords = [
    {
      tanggal: daysAgo(4, 7, 15),
      blok: "Blok A1",
      pemanen: "Suherman",
      mandor: "Pak Joko",
      jumlahTbs: 120,
      jumlahJanjang: 118,
      beratTotalKg: 2124.5,
      brondolanKg: 45.2,
      kualitasBuah: "matang",
      nomorKendaraan: "BM 1234 XY",
      tujuanTph: "TPH 3",
      waktuTiba: daysAgo(4, 9, 30),
      pks: "PKS Sawit Makmur",
      keraniPanen: "Budi Santoso",
      catatan: "Panen normal, cuaca cerah.",
    },
    {
      tanggal: daysAgo(3, 6, 50),
      blok: "Blok B2",
      pemanen: "Ahmad Yani",
      mandor: "Pak Joko",
      jumlahTbs: 98,
      jumlahJanjang: 95,
      beratTotalKg: 1710.0,
      brondolanKg: 30.0,
      kualitasBuah: "matang",
      nomorKendaraan: "BM 5678 XY",
      tujuanTph: "TPH 1",
      waktuTiba: daysAgo(3, 8, 45),
      pks: "PKS Sawit Makmur",
      keraniPanen: "Budi Santoso",
      catatan: null,
    },
    {
      tanggal: daysAgo(2, 7, 0),
      blok: "Blok A3",
      pemanen: "Dedi Kurniawan",
      mandor: "Pak Slamet",
      jumlahTbs: 75,
      jumlahJanjang: 70,
      beratTotalKg: 1225.0,
      brondolanKg: 18.5,
      kualitasBuah: "kurang_matang",
      nomorKendaraan: "BM 9012 XY",
      tujuanTph: "TPH 2",
      waktuTiba: daysAgo(2, 9, 10),
      pks: "PKS Sentosa Abadi",
      keraniPanen: "Rina Wati",
      catatan: "Sebagian buah masih kurang matang, perlu cek rotasi panen.",
    },
    {
      tanggal: daysAgo(1, 6, 40),
      blok: "Blok C1",
      pemanen: "Suherman",
      mandor: "Pak Slamet",
      jumlahTbs: 140,
      jumlahJanjang: 136,
      beratTotalKg: 2448.0,
      brondolanKg: 52.0,
      kualitasBuah: "matang",
      nomorKendaraan: "BM 1234 XY",
      tujuanTph: "TPH 4",
      waktuTiba: daysAgo(1, 8, 55),
      pks: "PKS Sawit Makmur",
      keraniPanen: "Budi Santoso",
      catatan: null,
    },
    {
      tanggal: daysAgo(0, 7, 20),
      blok: "Blok B1",
      pemanen: "Ahmad Yani",
      mandor: "Pak Joko",
      jumlahTbs: 60,
      jumlahJanjang: 55,
      beratTotalKg: 880.0,
      brondolanKg: 12.0,
      kualitasBuah: "terlalu_matang",
      nomorKendaraan: "BM 5678 XY",
      tujuanTph: "TPH 1",
      waktuTiba: daysAgo(0, 9, 5),
      pks: "PKS Sentosa Abadi",
      keraniPanen: "Rina Wati",
      catatan: "Keterlambatan angkut dari kemarin, buah mulai lewat matang.",
    },
  ];

  for (const r of sampleRecords) {
    const bjrKg = r.beratTotalKg / r.jumlahJanjang;
    await prisma.productionRecord.create({
      data: { ...r, bjrKg },
    });
  }

  console.log(`${sampleRecords.length} contoh pencatatan produksi dibuat.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
