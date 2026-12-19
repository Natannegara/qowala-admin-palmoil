import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { taskRepository } from "@/lib/repositories/task.repository";
import { isTaskStatus } from "@/lib/validation/task-status";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tasks = await taskRepository.findAll();
  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  const task = await taskRepository.create({
    judul,
    deskripsi: deskripsi || null,
    dueDate: dueDate ? new Date(dueDate) : null,
    status: status || "belum_selesai",
  });

  return NextResponse.json(task, { status: 201 });
}
