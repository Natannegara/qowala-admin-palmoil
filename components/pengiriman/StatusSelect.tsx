"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  PENGIRIMAN_STATUS_BADGE_CLASS,
  PENGIRIMAN_STATUS_LABELS,
  PENGIRIMAN_STATUS_VALUES,
  type PengirimanStatus,
} from "@/lib/validation/pengiriman-status";

// Dropdown kecil untuk mengubah status pengiriman langsung dari daftar,
// tanpa perlu buka halaman edit terpisah.
export default function StatusSelect({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [current, setCurrent] = useState(status);

  async function handleChange(newStatus: string) {
    const previous = current;
    setCurrent(newStatus);
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/pengiriman/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        alert("Gagal mengubah status pengiriman");
        setCurrent(previous);
        return;
      }
      router.refresh();
    } finally {
      setIsUpdating(false);
    }
  }

  const badgeClass =
    PENGIRIMAN_STATUS_BADGE_CLASS[current as PengirimanStatus] ??
    "bg-gray-100 text-gray-700";

  return (
    <select
      value={current}
      disabled={isUpdating}
      onChange={(e) => handleChange(e.target.value)}
      className={`rounded-full border-0 px-2 py-1 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-green-600 disabled:opacity-50 ${badgeClass}`}
    >
      {PENGIRIMAN_STATUS_VALUES.map((v) => (
        <option key={v} value={v}>
          {PENGIRIMAN_STATUS_LABELS[v]}
        </option>
      ))}
    </select>
  );
}
