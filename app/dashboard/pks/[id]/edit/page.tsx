import { notFound } from "next/navigation";
import { buyerRepository } from "@/lib/repositories/buyer.repository";
import BuyerForm from "@/components/pks/BuyerForm";

export const dynamic = "force-dynamic";

export default async function EditPksPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const buyer = await buyerRepository.findById(id);

  if (!buyer) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold text-gray-900">Ubah PKS</h1>
      <p className="mb-6 text-sm text-gray-500">
        Perbarui data Pabrik Kelapa Sawit (PKS) di bawah ini.
      </p>
      <BuyerForm
        mode="edit"
        buyerId={buyer.id}
        initialValues={{
          nama: buyer.nama,
          alamat: buyer.alamat ?? "",
          kontakPerson: buyer.kontakPerson ?? "",
          telepon: buyer.telepon ?? "",
          email: buyer.email ?? "",
          catatan: buyer.catatan ?? "",
        }}
      />
    </div>
  );
}
