"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type ImportSummary = {
  totalRows: number;
  sukses: number;
  gagal: number;
  errors: { row: number; message: string }[];
};

export default function ImportExportBar() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setSummary(null);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/produksi/import", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (!res.ok) {
        setErrorMsg(json.error ?? "Import gagal");
      } else {
        setSummary(json);
        router.refresh();
      }
    } catch {
      setErrorMsg("Terjadi kesalahan saat mengunggah file");
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-center gap-2">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- ini mengunduh file CSV dari API route, bukan navigasi ke halaman Next.js */}
        <a
          href="/api/produksi/export"
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Export CSV
        </a>

        <button
          type="button"
          disabled={isImporting}
          onClick={() => fileInputRef.current?.click()}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {isImporting ? "Mengimpor..." : "Import CSV"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {errorMsg && (
        <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {summary && (
        <div className="mt-3 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
          <p className="font-medium text-gray-800">
            Import selesai: {summary.sukses} berhasil, {summary.gagal} gagal
            dari {summary.totalRows} baris.
          </p>
          {summary.errors.length > 0 && (
            <ul className="mt-2 max-h-40 list-disc overflow-y-auto pl-5 text-red-700">
              {summary.errors.map((e, i) => (
                <li key={i}>{e.message}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
