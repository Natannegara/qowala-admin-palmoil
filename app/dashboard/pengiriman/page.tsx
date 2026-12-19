import Link from "next/link";
import { pengirimanRepository } from "@/lib/repositories/pengiriman.repository";
import DeleteButton from "@/components/pengiriman/DeleteButton";
import StatusSelect from "@/components/pengiriman/StatusSelect";

export const dynamic = "force-dynamic";

function formatTanggal(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function PengirimanPage() {
  const pengiriman = await pengirimanRepository.findAll();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Pengiriman ke PKS
          </h1>
          <p className="text-sm text-gray-500">
            Daftar pengiriman TBS dari kebun ke PKS.
          </p>
        </div>
        <Link
          href="/dashboard/pengiriman/baru"
          className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
        >
          + Tambah Pengiriman
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <Th>Tanggal Kirim</Th>
              <Th>PKS Tujuan</Th>
              <Th>Berat (Kg)</Th>
              <Th>No. Surat Jalan</Th>
              <Th>Status</Th>
              <Th>Aksi</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pengiriman.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Belum ada data pengiriman.
                </td>
              </tr>
            )}
            {pengiriman.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-2">
                  {formatTanggal(p.tanggalKirim)}
                </td>
                <td className="whitespace-nowrap px-4 py-2">{p.buyer.nama}</td>
                <td className="whitespace-nowrap px-4 py-2">
                  {p.beratKg.toFixed(2)}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {p.nomorSuratJalan ?? "-"}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  <StatusSelect id={p.id} status={p.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/dashboard/pengiriman/${p.id}/edit`}
                      className="text-sm font-medium text-green-700 hover:text-green-900"
                    >
                      Ubah
                    </Link>
                    <DeleteButton id={p.id} />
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
