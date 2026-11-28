import Link from "next/link";
import { productionRecordRepository } from "@/lib/repositories/production-record.repository";
import { KUALITAS_BUAH_LABELS } from "@/lib/validation/kualitas-buah";
import DeleteButton from "@/components/produksi/DeleteButton";
import ImportExportBar from "@/components/produksi/ImportExportBar";

export const dynamic = "force-dynamic";

function formatTanggal(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function ProduksiPage() {
  const records = await productionRecordRepository.findAll();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Pencatatan Produksi
          </h1>
          <p className="text-sm text-gray-500">
            Daftar hasil panen kelapa sawit.
          </p>
        </div>
        <Link
          href="/dashboard/produksi/baru"
          className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
        >
          + Tambah Record
        </Link>
      </div>

      <ImportExportBar />

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <Th>Tanggal</Th>
              <Th>Blok</Th>
              <Th>Pemanen</Th>
              <Th>Mandor</Th>
              <Th>Jml TBS</Th>
              <Th>Jml Janjang</Th>
              <Th>Berat Total (Kg)</Th>
              <Th>BJR (Kg)</Th>
              <Th>Kualitas Buah</Th>
              <Th>Aksi</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {records.length === 0 && (
              <tr>
                <td
                  colSpan={10}
                  className="px-4 py-6 text-center text-gray-400"
                >
                  Belum ada data pencatatan produksi.
                </td>
              </tr>
            )}
            {records.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-2">
                  {formatTanggal(r.tanggal)}
                </td>
                <td className="whitespace-nowrap px-4 py-2">{r.blok}</td>
                <td className="whitespace-nowrap px-4 py-2">{r.pemanen}</td>
                <td className="whitespace-nowrap px-4 py-2">{r.mandor}</td>
                <td className="whitespace-nowrap px-4 py-2">{r.jumlahTbs}</td>
                <td className="whitespace-nowrap px-4 py-2">
                  {r.jumlahJanjang}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {r.beratTotalKg.toFixed(2)}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {r.bjrKg.toFixed(2)}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {KUALITAS_BUAH_LABELS[
                    r.kualitasBuah as keyof typeof KUALITAS_BUAH_LABELS
                  ] ?? r.kualitasBuah}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/dashboard/produksi/${r.id}/edit`}
                      className="text-sm font-medium text-green-700 hover:text-green-900"
                    >
                      Ubah
                    </Link>
                    <DeleteButton id={r.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="whitespace-nowrap px-4 py-2 text-left font-medium text-gray-600">
      {children}
    </th>
  );
}
