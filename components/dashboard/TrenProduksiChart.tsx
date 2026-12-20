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
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#94a3b8" }} />
        <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
        <Tooltip
          contentStyle={{
            backgroundColor: "#1e293b",
            border: "1px solid #334155",
            borderRadius: 6,
          }}
          labelStyle={{ color: "#e2e8f0" }}
          itemStyle={{ color: "#34d399" }}
          formatter={(value) => [
            `${Number(value).toLocaleString("id-ID")} kg`,
            "Total",
          ]}
        />
        <Bar dataKey="totalKg" fill="#34d399" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
