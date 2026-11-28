import ProduksiForm from "@/components/produksi/ProduksiForm";

export const dynamic = "force-dynamic";

export default function TambahProduksiPage() {
  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold text-gray-900">
        Tambah Record Produksi
      </h1>
      <p className="mb-6 text-sm text-gray-500">
        Isi data hasil panen di bawah ini.
      </p>
      <ProduksiForm mode="create" />
    </div>
  );
}
