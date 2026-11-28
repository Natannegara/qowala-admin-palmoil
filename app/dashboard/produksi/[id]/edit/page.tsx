import { notFound } from "next/navigation";
import { productionRecordRepository } from "@/lib/repositories/production-record.repository";
import ProduksiForm from "@/components/produksi/ProduksiForm";

export const dynamic = "force-dynamic";

// Format Date -> string yang dipahami <input type="datetime-local">
// (yyyy-MM-ddTHH:mm, dalam waktu lokal browser/server).
function toDatetimeLocal(date: Date | null): string {
  if (!date) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default async function EditProduksiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const record = await productionRecordRepository.findById(id);

  if (!record) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold text-gray-900">
        Ubah Record Produksi
      </h1>
      <p className="mb-6 text-sm text-gray-500">
        Perbarui data hasil panen di bawah ini.
      </p>
      <ProduksiForm
        mode="edit"
        recordId={record.id}
        initialValues={{
          tanggal: toDatetimeLocal(record.tanggal),
          blok: record.blok,
          pemanen: record.pemanen,
          mandor: record.mandor,
          jumlahTbs: String(record.jumlahTbs),
          jumlahJanjang: String(record.jumlahJanjang),
          beratTotalKg: String(record.beratTotalKg),
          brondolanKg: String(record.brondolanKg),
          kualitasBuah: record.kualitasBuah,
          nomorKendaraan: record.nomorKendaraan ?? "",
          tujuanTph: record.tujuanTph ?? "",
          waktuTiba: toDatetimeLocal(record.waktuTiba),
          pks: record.pks ?? "",
          keraniPanen: record.keraniPanen ?? "",
          catatan: record.catatan ?? "",
        }}
      />
    </div>
  );
}
