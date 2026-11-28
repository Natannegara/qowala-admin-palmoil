import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { auth } from "@/auth";
import {
  productionRecordRepository,
  type ProductionRecordInput,
} from "@/lib/repositories/production-record.repository";
import { parseCsvRow } from "@/lib/csv";

export const dynamic = "force-dynamic";

// Ukuran batch insert. Dibuat kecil & berjalan sekuensial antar-batch
// (meski concurrent di dalam satu batch) supaya satu request import tidak
// menahan terlalu banyak koneksi DB sekaligus dan tetap aman dari limit
// durasi eksekusi function serverless di Vercel.
const BATCH_SIZE = 50;

type RowError = { row: number; message: string };

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let csvText: string;

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "File CSV tidak ditemukan pada field 'file'" },
        { status: 400 },
      );
    }
    csvText = await file.text();
  } else {
    // Fallback: body berupa teks CSV mentah.
    csvText = await request.text();
  }

  if (!csvText || csvText.trim() === "") {
    return NextResponse.json({ error: "File CSV kosong" }, { status: 400 });
  }

  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  if (parsed.errors.length > 0) {
    return NextResponse.json(
      {
        error: "Gagal membaca format CSV",
        detail: parsed.errors.slice(0, 5).map((e) => e.message),
      },
      { status: 400 },
    );
  }

  const rows = parsed.data;
  const totalRows = rows.length;

  const errors: RowError[] = [];
  const validInputs: { row: number; data: ProductionRecordInput }[] = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2; // +1 untuk header, +1 karena index mulai 0
    const result = parseCsvRow(row, rowNumber);
    if (result.success) {
      validInputs.push({ row: rowNumber, data: result.data });
    } else {
      errors.push({ row: rowNumber, message: result.error });
    }
  });

  let suksesCount = 0;

  // Insert dalam batch kecil (chunk ~50 baris). Antar-batch berjalan
  // berurutan (await), di dalam satu batch insert dijalankan paralel
  // (Promise.allSettled) supaya cepat tapi tetap terkendali.
  for (let i = 0; i < validInputs.length; i += BATCH_SIZE) {
    const batch = validInputs.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map((item) => productionRecordRepository.create(item.data)),
    );

    results.forEach((result, idx) => {
      const rowNumber = batch[idx].row;
      if (result.status === "fulfilled") {
        suksesCount += 1;
      } else {
        const message =
          result.reason instanceof Error
            ? result.reason.message
            : "Gagal menyimpan ke database";
        errors.push({ row: rowNumber, message });
      }
    });
  }

  return NextResponse.json({
    totalRows,
    sukses: suksesCount,
    gagal: totalRows - suksesCount,
    errors,
  });
}
