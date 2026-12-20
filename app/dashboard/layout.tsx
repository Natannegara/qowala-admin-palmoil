import { auth, signOut } from "@/auth";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="h-1.5 w-full bg-sky-400" />
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="text-lg font-semibold text-green-800"
            >
              Sawit Tracker
            </Link>
            <nav className="hidden items-center gap-4 text-sm font-medium text-gray-600 md:flex">
              <Link href="/dashboard/produksi" className="hover:text-green-700">
                Pencatatan Produksi
              </Link>
              <Link href="/dashboard/pengiriman" className="hover:text-green-700">
                Pengiriman PKS
              </Link>
              <Link href="/dashboard/pks" className="hover:text-green-700">
                Data PKS
              </Link>
              <Link href="/dashboard/tugas" className="hover:text-green-700">
                Tugas
              </Link>
              <span
                className="cursor-not-allowed text-gray-300"
                title="Segera hadir"
              >
                Laporan
              </span>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <span>{session?.user?.name ?? session?.user?.username}</span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-100"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-4">{children}</main>
    </div>
  );
}
