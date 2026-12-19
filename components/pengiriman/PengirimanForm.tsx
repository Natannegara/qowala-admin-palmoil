"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  PENGIRIMAN_STATUS_LABELS,
  PENGIRIMAN_STATUS_VALUES,
} from "@/lib/validation/pengiriman-status";

export type PengirimanFormValues = {
  buyerId: string;
  tanggalKirim: string; // datetime-local string
  beratKg: string;
  status: string;
  nomorSuratJalan: string;
  catatan: string;
};

const emptyValues: PengirimanFormValues = {
  buyerId: "",
  tanggalKirim: "",
  beratKg: "",
  status: "terjadwal",
  nomorSuratJalan: "",
  catatan: "",
};

export default function PengirimanForm({
  mode,
  pengirimanId,
  buyers,
  initialValues,
}: {
  mode: "create" | "edit";
  pengirimanId?: string;
  buyers: { id: string; nama: string }[];
  initialValues?: Partial<PengirimanFormValues>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<PengirimanFormValues>({
    ...emptyValues,
    buyerId: buyers[0]?.id ?? "",
    ...initialValues,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof PengirimanFormValues>(
    key: K,
    value: PengirimanFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload = {
      buyerId: values.buyerId,
      tanggalKirim: values.tanggalKirim
        ? new Date(values.tanggalKirim).toISOString()
        : null,
      beratKg: Number(values.beratKg),
      status: values.status,
      nomorSuratJalan: values.nomorSuratJalan || null,
      catatan: values.catatan || null,
    };

    try {
      const url =
        mode === "create"
          ? "/api/pengiriman"
          : `/api/pengiriman/${pengirimanId}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json.error ?? "Gagal menyimpan data");
        return;
      }

      router.push("/dashboard/pengiriman");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan saat menyimpan data");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="PKS Tujuan" required>
          <select
            required
            value={values.buyerId}
            onChange={(e) => update("buyerId", e.target.value)}
            className={inputClass}
          >
            {buyers.length === 0 && <option value="">Belum ada data PKS</option>}
            {buyers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nama}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Tanggal Kirim" required>
          <input
            type="datetime-local"
            required
            value={values.tanggalKirim}
            onChange={(e) => update("tanggalKirim", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Berat (Kg)" required>
          <input
            type="number"
            min={0}
            step="0.01"
            required
            value={values.beratKg}
            onChange={(e) => update("beratKg", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Status" required>
          <select
            required
            value={values.status}
            onChange={(e) => update("status", e.target.value)}
            className={inputClass}
          >
            {PENGIRIMAN_STATUS_VALUES.map((v) => (
              <option key={v} value={v}>
                {PENGIRIMAN_STATUS_LABELS[v]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Nomor Surat Jalan">
          <input
            type="text"
            value={values.nomorSuratJalan}
            onChange={(e) => update("nomorSuratJalan", e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Catatan">
        <textarea
          value={values.catatan}
          onChange={(e) => update("catatan", e.target.value)}
          rows={3}
          className={inputClass}
        />
      </Field>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
        >
          {isSubmitting ? "Menyimpan..." : "Simpan"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/dashboard/pengiriman")}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Batal
        </button>
      </div>
    </form>
  );
}

const inputClass =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
    </div>
  );
}
