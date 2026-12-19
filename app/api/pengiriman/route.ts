import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { pengirimanRepository } from "@/lib/repositories/pengiriman.repository";
import { isPengirimanStatus } from "@/lib/validation/pengiriman-status";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const pengiriman = await pengirimanRepository.findAll();
  return NextResponse.json(pengiriman);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    buyerId,
    tanggalKirim,
    beratKg,
    status,
    nomorSuratJalan,
    catatan,
  } = body ?? {};

  if (!buyerId || !tanggalKirim || beratKg === undefined) {
    return NextResponse.json(
      { error: "Kolom wajib belum lengkap" },
      { status: 400 },
    );
  }

  if (status !== undefined && !isPengirimanStatus(status)) {
    return NextResponse.json(
      { error: "Nilai status tidak valid" },
      { status: 400 },
    );
  }

  const pengiriman = await pengirimanRepository.create({
    buyerId,
    tanggalKirim: new Date(tanggalKirim),
    beratKg: Number(beratKg),
    status: status || "terjadwal",
    nomorSuratJalan: nomorSuratJalan || null,
    catatan: catatan || null,
  });

  return NextResponse.json(pengiriman, { status: 201 });
}
