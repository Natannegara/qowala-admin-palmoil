// Nilai valid untuk kolom status pada Task.

export const TASK_STATUS_VALUES = ["belum_selesai", "selesai"] as const;

export type TaskStatus = (typeof TASK_STATUS_VALUES)[number];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  belum_selesai: "Belum Selesai",
  selesai: "Selesai",
};

export function isTaskStatus(value: unknown): value is TaskStatus {
  return (
    typeof value === "string" &&
    (TASK_STATUS_VALUES as readonly string[]).includes(value)
  );
}
