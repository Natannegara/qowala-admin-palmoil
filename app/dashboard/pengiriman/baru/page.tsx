import { buyerRepository } from "@/lib/repositories/buyer.repository";
import PengirimanForm from "@/components/pengiriman/PengirimanForm";

export const dynamic = "force-dynamic";

export default async function TambahPengirimanPage() {
  const buyers = await buyerRepository.findAll();

  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold text-gray-900">
        Tambah Pengiriman
      </h1>
      <p className="mb-6 text-sm text-gray-500">
        Isi data pengiriman TBS ke PKS di bawah ini.
      </p>
      <PengirimanForm
        mode="create"
        buyers={buyers.map((b) => ({ id: b.id, nama: b.nama }))}
      />
    </div>
  );
}
