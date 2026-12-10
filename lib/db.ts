import { neon } from "@neondatabase/serverless";
import type { Task } from "@/types/task";

export function getSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is not set.");
  }
  return neon(databaseUrl);
}

export interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  created_at: string | Date;
}

export function mapTaskRow(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    completed: row.completed,
    createdAt: new Date(row.created_at).getTime(),
  };
}
