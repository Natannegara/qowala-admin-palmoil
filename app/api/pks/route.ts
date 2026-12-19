import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { buyerRepository } from "@/lib/repositories/buyer.repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const buyers = await buyerRepository.findAll();
  return NextResponse.json(buyers);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { nama, alamat, kontakPerson, telepon, email, catatan } = body ?? {};

  if (!nama) {
    return NextResponse.json(
      { error: "Kolom wajib belum lengkap" },
      { status: 400 },
    );
  }

  const buyer = await buyerRepository.create({
    nama,
    alamat: alamat || null,
    kontakPerson: kontakPerson || null,
    telepon: telepon || null,
    email: email || null,
    catatan: catatan || null,
  });

  return NextResponse.json(buyer, { status: 201 });
}
