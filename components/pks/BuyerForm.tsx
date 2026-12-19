"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export type BuyerFormValues = {
  nama: string;
  alamat: string;
  kontakPerson: string;
  telepon: string;
  email: string;
  catatan: string;
};

const emptyValues: BuyerFormValues = {
  nama: "",
  alamat: "",
  kontakPerson: "",
  telepon: "",
  email: "",
  catatan: "",
};

export default function BuyerForm({
  mode,
  buyerId,
  initialValues,
}: {
  mode: "create" | "edit";
  buyerId?: string;
  initialValues?: Partial<BuyerFormValues>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<BuyerFormValues>({
    ...emptyValues,
    ...initialValues,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof BuyerFormValues>(
    key: K,
    value: BuyerFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload = {
      nama: values.nama,
      alamat: values.alamat || null,
      kontakPerson: values.kontakPerson || null,
      telepon: values.telepon || null,
      email: values.email || null,
      catatan: values.catatan || null,
    };

    try {
      const url = mode === "create" ? "/api/pks" : `/api/pks/${buyerId}`;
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

      router.push("/dashboard/pks");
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
        <Field label="Nama PKS" required>
          <input
            type="text"
            required
            value={values.nama}
            onChange={(e) => update("nama", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Kontak Person">
          <input
            type="text"
            value={values.kontakPerson}
            onChange={(e) => update("kontakPerson", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Telepon">
          <input
            type="text"
            value={values.telepon}
            onChange={(e) => update("telepon", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Email">
          <input
            type="email"
            value={values.email}
            onChange={(e) => update("email", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Alamat">
          <input
            type="text"
            value={values.alamat}
            onChange={(e) => update("alamat", e.target.value)}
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
          onClick={() => router.push("/dashboard/pks")}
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
