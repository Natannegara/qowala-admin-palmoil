"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Task } from "@prisma/client";

function formatDueDate(date: Date | null): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(
    date,
  );
}

export default function TaskManager({ tasks }: { tasks: Task[] }) {
  const router = useRouter();
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/tugas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul,
          deskripsi: deskripsi || null,
          dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json.error ?? "Gagal menambah tugas");
        return;
      }

      setJudul("");
      setDeskripsi("");
      setDueDate("");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan saat menambah tugas");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggle(task: Task) {
    setBusyId(task.id);
    try {
      const newStatus =
        task.status === "selesai" ? "belum_selesai" : "selesai";
      const res = await fetch(`/api/tugas/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul: task.judul,
          deskripsi: task.deskripsi,
          dueDate: task.dueDate,
          status: newStatus,
        }),
      });
      if (!res.ok) {
        alert("Gagal mengubah status tugas");
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus tugas ini? Tindakan ini tidak bisa dibatalkan.")) {
      return;
    }
    setBusyId(id);
    try {
      const res = await fetch(`/api/tugas/${id}`, { method: "DELETE" });
      if (!res.ok) {
        alert("Gagal menghapus tugas");
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="rounded-lg border border-gray-200 bg-white p-4"
      >
        {error && (
          <div className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Judul tugas"
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            className="sm:col-span-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
          />
          <input
            type="text"
            placeholder="Deskripsi (opsional)"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-3 rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
        >
          {isSubmitting ? "Menambah..." : "+ Tambah Tugas"}
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="whitespace-nowrap px-4 py-2 text-left font-medium text-gray-600">
                Selesai
              </th>
              <th className="whitespace-nowrap px-4 py-2 text-left font-medium text-gray-600">
                Judul
              </th>
              <th className="whitespace-nowrap px-4 py-2 text-left font-medium text-gray-600">
                Deskripsi
              </th>
              <th className="whitespace-nowrap px-4 py-2 text-left font-medium text-gray-600">
                Tenggat
              </th>
              <th className="whitespace-nowrap px-4 py-2 text-left font-medium text-gray-600">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tasks.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Belum ada tugas.
                </td>
              </tr>
            )}
            {tasks.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-2">
                  <input
                    type="checkbox"
                    checked={t.status === "selesai"}
                    disabled={busyId === t.id}
                    onChange={() => handleToggle(t)}
                    className="h-4 w-4 accent-green-700"
                  />
                </td>
                <td
                  className={`whitespace-nowrap px-4 py-2 ${
                    t.status === "selesai"
                      ? "text-gray-400 line-through"
                      : "text-gray-900"
                  }`}
                >
                  {t.judul}
                </td>
                <td className="px-4 py-2 text-gray-600">
                  {t.deskripsi ?? "-"}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {formatDueDate(t.dueDate)}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(t.id)}
                    disabled={busyId === t.id}
                    className="text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
