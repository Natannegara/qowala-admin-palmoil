import { taskRepository } from "@/lib/repositories/task.repository";
import TaskManager from "@/components/tugas/TaskManager";

export const dynamic = "force-dynamic";

export default async function TugasPage() {
  const tasks = await taskRepository.findAll();

  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold text-gray-900">Tugas</h1>
      <p className="mb-6 text-sm text-gray-500">
        Catat & pantau tugas-tugas operasional kebun.
      </p>
      <TaskManager tasks={tasks} />
    </div>
  );
}
