export type TaskFilter = "all" | "active" | "completed";

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: number;
}
