"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  KUALITAS_BUAH_LABELS,
  KUALITAS_BUAH_VALUES,
} from "@/lib/validation/kualitas-buah";

export type ProduksiFormValues = {
  tanggal: string; // datetime-local string
  blok: string;
  pemanen: string;
  mandor: string;
  jumlahTbs: string;
  jumlahJanjang: string;
  beratTotalKg: string;
  brondolanKg: string;
  kualitasBuah: string;
  nomorKendaraan: string;
  tujuanTph: string;
  waktuTiba: string;
  pks: string;
  keraniPanen: string;
  catatan: string;
};

const emptyValues: ProduksiFormValues = {
  tanggal: "",
  blok: "",
  pemanen: "",
  mandor: "",
  jumlahTbs: "",
  jumlahJanjang: "",
  beratTotalKg: "",
  brondolanKg: "0",
  kualitasBuah: "matang",
  nomorKendaraan: "",
  tujuanTph: "",
  waktuTiba: "",
  pks: "",
  keraniPanen: "",
  catatan: "",
};

export default function ProduksiForm({
  mode,
  recordId,
  initialValues,
}: {
  mode: "create" | "edit";
  recordId?: string;
  initialValues?: Partial<ProduksiFormValues>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ProduksiFormValues>({
    ...emptyValues,
    ...initialValues,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof ProduksiFormValues>(
    key: K,
    value: ProduksiFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload = {
      tanggal: values.tanggal ? new Date(values.tanggal).toISOString() : null,
      blok: values.blok,
      pemanen: values.pemanen,
      mandor: values.mandor,
      jumlahTbs: Number(values.jumlahTbs),
      jumlahJanjang: Number(values.jumlahJanjang),
      beratTotalKg: Number(values.beratTotalKg),
      brondolanKg: Number(values.brondolanKg || 0),
      kualitasBuah: values.kualitasBuah,
      nomorKendaraan: values.nomorKendaraan || null,
      tujuanTph: values.tujuanTph || null,
      waktuTiba: values.waktuTiba
        ? new Date(values.waktuTiba).toISOString()
        : null,
      pks: values.pks || null,
      keraniPanen: values.keraniPanen || null,
      catatan: values.catatan || null,
    };

    try {
      const url =
        mode === "create" ? "/api/produksi" : `/api/produksi/${recordId}`;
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

      router.push("/dashboard/produksi");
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
        <Field label="Tanggal & Waktu Panen" required>
          <input
            type="datetime-local"
            required
            value={values.tanggal}
            onChange={(e) => update("tanggal", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Blok" required>
          <input
            type="text"
            required
            value={values.blok}
            onChange={(e) => update("blok", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Pemanen" required>
          <input
            type="text"
            required
            value={values.pemanen}
            onChange={(e) => update("pemanen", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Mandor" required>
          <input
            type="text"
            required
            value={values.mandor}
            onChange={(e) => update("mandor", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Jumlah TBS" required>
          <input
            type="number"
            min={0}
            required
            value={values.jumlahTbs}
            onChange={(e) => update("jumlahTbs", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Jumlah Janjang" required>
          <input
            type="number"
            min={0}
            required
            value={values.jumlahJanjang}
            onChange={(e) => update("jumlahJanjang", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Berat Total (Kg)" required>
          <input
            type="number"
            min={0}
            step="0.01"
            required
            value={values.beratTotalKg}
            onChange={(e) => update("beratTotalKg", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Brondolan (Kg)">
          <input
            type="number"
            min={0}
            step="0.01"
            value={values.brondolanKg}
            onChange={(e) => update("brondolanKg", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Kualitas Buah" required>
          <select
            required
            value={values.kualitasBuah}
            onChange={(e) => update("kualitasBuah", e.target.value)}
            className={inputClass}
          >
            {KUALITAS_BUAH_VALUES.map((v) => (
              <option key={v} value={v}>
                {KUALITAS_BUAH_LABELS[v]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Nomor Kendaraan">
          <input
            type="text"
            value={values.nomorKendaraan}
            onChange={(e) => update("nomorKendaraan", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Tujuan TPH/PKS">
          <input
            type="text"
            value={values.tujuanTph}
            onChange={(e) => update("tujuanTph", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Waktu Tiba">
          <input
            type="datetime-local"
            value={values.waktuTiba}
            onChange={(e) => update("waktuTiba", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="PKS">
          <input
            type="text"
            value={values.pks}
            onChange={(e) => update("pks", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Kerani Panen">
          <input
            type="text"
            value={values.keraniPanen}
            onChange={(e) => update("keraniPanen", e.target.value)}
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
          onClick={() => router.push("/dashboard/produksi")}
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
