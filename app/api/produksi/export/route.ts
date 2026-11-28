import { NextResponse } from "next/server";
import Papa from "papaparse";
import { auth } from "@/auth";
import { productionRecordRepository } from "@/lib/repositories/production-record.repository";
import { csvHeaders, recordToCsvRow } from "@/lib/csv";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const records = await productionRecordRepository.findAll();
  const rows = records.map(recordToCsvRow);
  const csv = Papa.unparse(
    { fields: csvHeaders(), data: rows },
    { header: true },
  );

  // Tambahkan BOM supaya Excel membuka UTF-8 dengan benar (karakter "é", dll).
  const csvWithBom = "﻿" + csv;
  const filename = `pencatatan-produksi-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csvWithBom, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
