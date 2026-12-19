import BuyerForm from "@/components/pks/BuyerForm";

export const dynamic = "force-dynamic";

export default function TambahPksPage() {
  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold text-gray-900">
        Tambah PKS
      </h1>
      <p className="mb-6 text-sm text-gray-500">
        Isi data Pabrik Kelapa Sawit (PKS) di bawah ini.
      </p>
      <BuyerForm mode="create" />
    </div>
  );
}
