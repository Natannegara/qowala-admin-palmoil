import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { taskRepository } from "@/lib/repositories/task.repository";
import { isTaskStatus } from "@/lib/validation/task-status";

export const dynamic = "force-dynamic";

// Update tugas — dipakai untuk tandai selesai/belum selesai dari daftar
// (lihat components/tugas/ToggleStatusButton.tsx), juga bisa dipakai untuk
// mengubah judul/deskripsi/dueDate kalau diperlukan nanti.
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await taskRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Tugas tidak ditemukan" }, { status: 404 });
  }

  const body = await request.json();
  const { judul, deskripsi, dueDate, status } = body ?? {};

  if (!judul) {
    return NextResponse.json(
      { error: "Kolom wajib belum lengkap" },
      { status: 400 },
    );
  }

  if (status !== undefined && !isTaskStatus(status)) {
    return NextResponse.json(
      { error: "Nilai status tidak valid" },
      { status: 400 },
    );
  }

  const task = await taskRepository.update(id, {
    judul,
    deskripsi: deskripsi || null,
    dueDate: dueDate ? new Date(dueDate) : null,
    status: status || existing.status,
  });

  return NextResponse.json(task);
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
  const existing = await taskRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Tugas tidak ditemukan" }, { status: 404 });
  }

  await taskRepository.delete(id);
  return NextResponse.json({ success: true });
}
