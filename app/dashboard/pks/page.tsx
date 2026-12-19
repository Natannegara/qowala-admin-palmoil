import Link from "next/link";
import { buyerRepository } from "@/lib/repositories/buyer.repository";
import DeleteButton from "@/components/pks/DeleteButton";

export const dynamic = "force-dynamic";

export default async function PksPage() {
  const buyers = await buyerRepository.findAll();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Data PKS</h1>
          <p className="text-sm text-gray-500">
            Daftar Pabrik Kelapa Sawit (PKS) pembeli TBS.
          </p>
        </div>
        <Link
          href="/dashboard/pks/baru"
          className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
        >
          + Tambah PKS
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <Th>Nama PKS</Th>
              <Th>Kontak Person</Th>
              <Th>Telepon</Th>
              <Th>Email</Th>
              <Th>Alamat</Th>
              <Th>Aksi</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {buyers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Belum ada data PKS.
                </td>
              </tr>
            )}
            {buyers.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-2 font-medium text-gray-900">
                  {b.nama}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {b.kontakPerson ?? "-"}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {b.telepon ?? "-"}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {b.email ?? "-"}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {b.alamat ?? "-"}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/dashboard/pks/${b.id}/edit`}
                      className="text-sm font-medium text-green-700 hover:text-green-900"
                    >
                      Ubah
                    </Link>
                    <DeleteButton id={b.id} />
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
