import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { productionRecordRepository } from "@/lib/repositories/production-record.repository";
import { isKualitasBuah } from "@/lib/validation/kualitas-buah";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const record = await productionRecordRepository.findById(id);
  if (!record) {
    return NextResponse.json({ error: "Record tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json(record);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await productionRecordRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Record tidak ditemukan" }, { status: 404 });
  }

  const body = await request.json();
  const {
    tanggal,
    blok,
    pemanen,
    mandor,
    jumlahTbs,
    jumlahJanjang,
    beratTotalKg,
    brondolanKg,
    kualitasBuah,
    nomorKendaraan,
    tujuanTph,
    waktuTiba,
    pks,
    keraniPanen,
    catatan,
  } = body ?? {};

  if (
    !tanggal ||
    !blok ||
    !pemanen ||
    !mandor ||
    jumlahTbs === undefined ||
    jumlahJanjang === undefined ||
    beratTotalKg === undefined ||
    !kualitasBuah
  ) {
    return NextResponse.json(
      { error: "Kolom wajib belum lengkap" },
      { status: 400 },
    );
  }

  if (!isKualitasBuah(kualitasBuah)) {
    return NextResponse.json(
      { error: "Nilai kualitas buah tidak valid" },
      { status: 400 },
    );
  }

  const record = await productionRecordRepository.update(id, {
    tanggal: new Date(tanggal),
    blok,
    pemanen,
    mandor,
    jumlahTbs: Number(jumlahTbs),
    jumlahJanjang: Number(jumlahJanjang),
    beratTotalKg: Number(beratTotalKg),
    brondolanKg: brondolanKg !== undefined ? Number(brondolanKg) : 0,
    kualitasBuah,
    nomorKendaraan: nomorKendaraan || null,
    tujuanTph: tujuanTph || null,
    waktuTiba: waktuTiba ? new Date(waktuTiba) : null,
    pks: pks || null,
    keraniPanen: keraniPanen || null,
    catatan: catatan || null,
  });

  return NextResponse.json(record);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await productionRecordRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Record tidak ditemukan" }, { status: 404 });
  }

  await productionRecordRepository.delete(id);
  return NextResponse.json({ success: true });
}
