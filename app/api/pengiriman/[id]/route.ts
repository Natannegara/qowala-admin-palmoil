import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { pengirimanRepository } from "@/lib/repositories/pengiriman.repository";
import { isPengirimanStatus } from "@/lib/validation/pengiriman-status";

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
  const pengiriman = await pengirimanRepository.findById(id);
  if (!pengiriman) {
    return NextResponse.json(
      { error: "Pengiriman tidak ditemukan" },
      { status: 404 },
    );
  }

  return NextResponse.json(pengiriman);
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
  const existing = await pengirimanRepository.findById(id);
  if (!existing) {
    return NextResponse.json(
      { error: "Pengiriman tidak ditemukan" },
      { status: 404 },
    );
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

  const pengiriman = await pengirimanRepository.update(id, {
    buyerId,
    tanggalKirim: new Date(tanggalKirim),
    beratKg: Number(beratKg),
    status: status || "terjadwal",
    nomorSuratJalan: nomorSuratJalan || null,
    catatan: catatan || null,
  });

  return NextResponse.json(pengiriman);
}

// Update status saja — dipakai tombol ubah status langsung di halaman daftar
// (lihat components/pengiriman/StatusSelect.tsx) tanpa perlu buka form edit.
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await pengirimanRepository.findById(id);
  if (!existing) {
    return NextResponse.json(
      { error: "Pengiriman tidak ditemukan" },
      { status: 404 },
    );
  }

  const body = await request.json();
  const { status } = body ?? {};

  if (!isPengirimanStatus(status)) {
    return NextResponse.json(
      { error: "Nilai status tidak valid" },
      { status: 400 },
    );
  }

  const pengiriman = await pengirimanRepository.updateStatus(id, status);
  return NextResponse.json(pengiriman);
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
  const existing = await pengirimanRepository.findById(id);
  if (!existing) {
    return NextResponse.json(
      { error: "Pengiriman tidak ditemukan" },
      { status: 404 },
    );
  }

  await pengirimanRepository.delete(id);
  return NextResponse.json({ success: true });
}
