import type { Task } from "@/types/task";

const STORAGE_KEY = "taskflow_tasks_v1";

export const SEED_TASKS: Task[] = [
  {
    id: "sample-1",
    title: "Review Q2 sprint priorities with design",
    description: "Confirm mobile 375px layout and button states before handoff.",
    completed: false,
    createdAt: 1700000003000,
  },
  {
    id: "sample-2",
    title: "Send client invoice for March retainer",
    description: "Include updated hours from the Friday check-in.",
    completed: true,
    createdAt: 1700000002000,
  },
  {
    id: "sample-3",
    title: "Draft release notes for TaskFlow v0.1",
    completed: false,
    createdAt: 1700000001000,
  },
];

export function loadTasks(): Task[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_TASKS));
      return SEED_TASKS;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item): item is Task =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Task).id === "string" &&
        typeof (item as Task).title === "string" &&
        typeof (item as Task).completed === "boolean" &&
        typeof (item as Task).createdAt === "number"
    );
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota / private mode write errors in prototype
  }
}
