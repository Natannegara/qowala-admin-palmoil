import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { buyerRepository } from "@/lib/repositories/buyer.repository";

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
  const buyer = await buyerRepository.findById(id);
  if (!buyer) {
    return NextResponse.json({ error: "PKS tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json(buyer);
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
  const existing = await buyerRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "PKS tidak ditemukan" }, { status: 404 });
  }

  const body = await request.json();
  const { nama, alamat, kontakPerson, telepon, email, catatan } = body ?? {};

  if (!nama) {
    return NextResponse.json(
      { error: "Kolom wajib belum lengkap" },
      { status: 400 },
    );
  }

  const buyer = await buyerRepository.update(id, {
    nama,
    alamat: alamat || null,
    kontakPerson: kontakPerson || null,
    telepon: telepon || null,
    email: email || null,
    catatan: catatan || null,
  });

  return NextResponse.json(buyer);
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
  const existing = await buyerRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "PKS tidak ditemukan" }, { status: 404 });
  }

  try {
    await buyerRepository.delete(id);
  } catch (error) {
    // PKS masih punya data pengiriman terkait (foreign key constraint).
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return NextResponse.json(
        {
          error:
            "PKS ini masih punya data pengiriman terkait, hapus data pengirimannya terlebih dahulu.",
        },
        { status: 409 },
      );
    }
    throw error;
  }

  return NextResponse.json({ success: true });
}
