import { notFound } from "next/navigation";
import { pengirimanRepository } from "@/lib/repositories/pengiriman.repository";
import { buyerRepository } from "@/lib/repositories/buyer.repository";
import PengirimanForm from "@/components/pengiriman/PengirimanForm";

export const dynamic = "force-dynamic";

// Format Date -> string yang dipahami <input type="datetime-local">
// (yyyy-MM-ddTHH:mm, dalam waktu lokal browser/server).
function toDatetimeLocal(date: Date | null): string {
  if (!date) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default async function EditPengirimanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [pengiriman, buyers] = await Promise.all([
    pengirimanRepository.findById(id),
    buyerRepository.findAll(),
  ]);

  if (!pengiriman) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold text-gray-900">
        Ubah Pengiriman
      </h1>
      <p className="mb-6 text-sm text-gray-500">
        Perbarui data pengiriman TBS ke PKS di bawah ini.
      </p>
      <PengirimanForm
        mode="edit"
        pengirimanId={pengiriman.id}
        buyers={buyers.map((b) => ({ id: b.id, nama: b.nama }))}
        initialValues={{
          buyerId: pengiriman.buyerId,
          tanggalKirim: toDatetimeLocal(pengiriman.tanggalKirim),
          beratKg: String(pengiriman.beratKg),
          status: pengiriman.status,
          nomorSuratJalan: pengiriman.nomorSuratJalan ?? "",
          catatan: pengiriman.catatan ?? "",
        }}
      />
    </div>
  );
}
