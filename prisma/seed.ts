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

  const jumlahProduksi = await prisma.productionRecord.count();
  if (jumlahProduksi === 0) {
    for (const r of sampleRecords) {
      const bjrKg = r.beratTotalKg / r.jumlahJanjang;
      await prisma.productionRecord.create({
        data: { ...r, bjrKg },
      });
    }
    console.log(`${sampleRecords.length} contoh pencatatan produksi dibuat.`);
  } else {
    console.log("Data pencatatan produksi sudah ada, lewati seed.");
  }

  const jumlahBuyer = await prisma.buyer.count();
  if (jumlahBuyer > 0) {
    console.log("Data PKS (Buyer) sudah ada, lewati seed PKS & pengiriman & tugas.");
    return;
  }

  const buyerSentosa = await prisma.buyer.create({
    data: {
      nama: "PKS Sentosa Abadi",
      alamat: "Jl. Lintas Sumatera KM 12, Kec. Tapung",
      kontakPerson: "Hendra Gunawan",
      telepon: "0761-123456",
      email: "procurement@sentosa-abadi.co.id",
      catatan: "Jadwal timbang pagi mulai 07.00.",
    },
  });
  const buyerMakmur = await prisma.buyer.create({
    data: {
      nama: "PKS Makmur Jaya",
      alamat: "Jl. Raya Perkebunan No. 45",
      kontakPerson: "Siti Aminah",
      telepon: "0761-987654",
      email: "siti.aminah@makmurjaya.id",
      catatan: null,
    },
  });
  const buyerTani = await prisma.buyer.create({
    data: {
      nama: "PKS Tani Sejahtera",
      alamat: "Jl. Poros Desa Sukamaju",
      kontakPerson: "Rudi Hartono",
      telepon: "0812-3456789",
      email: null,
      catatan: "Minta konfirmasi H-1 sebelum kirim.",
    },
  });

  console.log("3 contoh PKS (Buyer) dibuat.");

  const samplePengiriman = [
    {
      buyerId: buyerSentosa.id,
      tanggalKirim: daysAgo(4, 10, 0),
      beratKg: 2100.0,
      status: "selesai",
      nomorSuratJalan: "SJ-0001",
      catatan: null,
    },
    {
      buyerId: buyerMakmur.id,
      tanggalKirim: daysAgo(3, 9, 30),
      beratKg: 1750.0,
      status: "selesai",
      nomorSuratJalan: "SJ-0002",
      catatan: null,
    },
    {
      buyerId: buyerSentosa.id,
      tanggalKirim: daysAgo(2, 11, 15),
      beratKg: 1980.0,
      status: "diterima_ditimbang",
      nomorSuratJalan: "SJ-0003",
      catatan: "Menunggu hasil timbang final.",
    },
    {
      buyerId: buyerTani.id,
      tanggalKirim: daysAgo(1, 8, 45),
      beratKg: 1420.0,
      status: "dikirim",
      nomorSuratJalan: "SJ-0004",
      catatan: null,
    },
    {
      buyerId: buyerMakmur.id,
      tanggalKirim: daysAgo(0, 7, 30),
      beratKg: 2250.0,
      status: "terjadwal",
      nomorSuratJalan: null,
      catatan: "Rencana berangkat siang.",
    },
    {
      buyerId: buyerTani.id,
      tanggalKirim: daysAgo(0, 13, 0),
      beratKg: 1600.0,
      status: "terjadwal",
      nomorSuratJalan: null,
      catatan: null,
    },
  ];

  for (const p of samplePengiriman) {
    await prisma.pengiriman.create({ data: p });
  }

  console.log(`${samplePengiriman.length} contoh pengiriman PKS dibuat.`);

  function daysFromNow(n: number): Date {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    d.setHours(9, 0, 0, 0);
    return d;
  }

  const sampleTasks = [
    {
      judul: "Cek jadwal timbang PKS Sentosa Abadi",
      deskripsi: "Konfirmasi ulang jadwal timbang minggu ini.",
      dueDate: daysFromNow(1),
      status: "belum_selesai",
    },
    {
      judul: "Siapkan truk angkut untuk Blok C1",
      deskripsi: null,
      dueDate: daysFromNow(2),
      status: "belum_selesai",
    },
    {
      judul: "Rekap hasil panen mingguan",
      deskripsi: "Rekap untuk laporan ke pemilik kebun.",
      dueDate: daysFromNow(5),
      status: "belum_selesai",
    },
    {
      judul: "Servis rutin alat angkut",
      deskripsi: "Sudah dilakukan minggu lalu.",
      dueDate: daysAgo(6, 9, 0),
      status: "selesai",
    },
  ];

  for (const t of sampleTasks) {
    await prisma.task.create({ data: t });
  }

  console.log(`${sampleTasks.length} contoh tugas dibuat.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
