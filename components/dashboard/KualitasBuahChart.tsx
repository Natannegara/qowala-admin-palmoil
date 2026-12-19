"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KUALITAS_BUAH_LABELS } from "@/lib/validation/kualitas-buah";

export default function KualitasBuahChart({
  data,
}: {
  data: Record<string, number>;
}) {
  const chartData = Object.entries(data).map(([key, value]) => ({
    label:
      KUALITAS_BUAH_LABELS[key as keyof typeof KUALITAS_BUAH_LABELS] ?? key,
    jumlah: value,
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chartData} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="label"
          width={110}
          tick={{ fontSize: 12 }}
        />
        <Tooltip formatter={(value) => [`${Number(value)} record`, "Jumlah"]} />
        <Bar dataKey="jumlah" fill="#ca8a04" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
