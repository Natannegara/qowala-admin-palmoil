import { auth, signOut } from "@/auth";
import Link from "next/link";
import Sidebar from "@/components/layout/Sidebar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-slate-800">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-6">
              <Link href="/dashboard" className="text-lg font-semibold text-emerald-400">
                Sawit Tracker
              </Link>
              <nav className="hidden items-center gap-4 text-sm font-medium text-gray-300 md:flex">
                <span className="cursor-not-allowed" title="Segera hadir">
                  Kontak
                </span>
                <span className="cursor-not-allowed" title="Segera hadir">
                  Profil Perusahaan
                </span>
                <span className="cursor-not-allowed" title="Segera hadir">
                  Laporan
                </span>
              </nav>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-300">
              <span>{session?.user?.name ?? session?.user?.username}</span>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/login" });
                }}
              >
                <button
                  type="submit"
                  className="rounded-md border border-gray-600 px-3 py-1 text-sm text-gray-200 hover:bg-slate-700"
                >
                  Keluar
                </button>
              </form>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-4 py-4">{children}</main>
      </div>
    </div>
  );
}
