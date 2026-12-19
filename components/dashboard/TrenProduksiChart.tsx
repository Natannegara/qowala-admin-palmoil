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

function formatBulan(key: string): string {
  const [tahun, bulan] = key.split("-");
  const date = new Date(Number(tahun), Number(bulan) - 1, 1);
  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "2-digit",
  }).format(date);
}

export default function TrenProduksiChart({
  data,
}: {
  data: { bulan: string; totalKg: number }[];
}) {
  const chartData = data.map((d) => ({
    label: formatBulan(d.bulan),
    totalKg: Math.round(d.totalKg),
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          formatter={(value) => [
            `${Number(value).toLocaleString("id-ID")} kg`,
            "Total",
          ]}
        />
        <Bar dataKey="totalKg" fill="#15803d" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
