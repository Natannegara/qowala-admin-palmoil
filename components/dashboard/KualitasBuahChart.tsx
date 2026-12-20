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
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={chartData} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis
          type="number"
          tick={{ fontSize: 12, fill: "#94a3b8" }}
          allowDecimals={false}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={110}
          tick={{ fontSize: 12, fill: "#94a3b8" }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#1e293b",
            border: "1px solid #334155",
            borderRadius: 6,
          }}
          labelStyle={{ color: "#e2e8f0" }}
          itemStyle={{ color: "#fbbf24" }}
          formatter={(value) => [`${Number(value)} record`, "Jumlah"]}
        />
        <Bar dataKey="jumlah" fill="#fbbf24" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
