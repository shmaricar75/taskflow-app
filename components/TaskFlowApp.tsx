"use client";

import { useCallback, useEffect, useState } from "react";
import type { Task, TaskFilter } from "@/types/task";
import { TaskForm } from "@/components/TaskForm";
import { TaskFilters } from "@/components/TaskFilters";
import { TaskItem } from "@/components/TaskItem";

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export function TaskFlowApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(await parseErrorMessage(res, "Failed to load tasks."));
      }
      const data = (await res.json()) as Task[];
      setTasks(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load tasks from server."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  async function handleAddTask(title: string, description?: string) {
    setError(null);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });

    if (!res.ok) {
      const msg = await parseErrorMessage(res, "Failed to create task.");
      setError(msg);
      throw new Error(msg);
    }

    const created = (await res.json()) as Task;
    setTasks((prev) => [created, ...prev]);
  }

  async function handleToggleTask(id: string) {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    setError(null);
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !target.completed }),
    });

    if (!res.ok) {
      const msg = await parseErrorMessage(res, "Failed to update task.");
      setError(msg);
      throw new Error(msg);
    }

    const updated = (await res.json()) as Task;
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleUpdateTask(id: string, title: string, description?: string) {
    setError(null);
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description: description ?? null }),
    });

    if (!res.ok) {
      const msg = await parseErrorMessage(res, "Failed to update task.");
      setError(msg);
      throw new Error(msg);
    }

    const updated = (await res.json()) as Task;
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleDeleteTask(id: string) {
    setError(null);
    const res = await fetch(`/api/tasks/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const msg = await parseErrorMessage(res, "Failed to delete task.");
      setError(msg);
      throw new Error(msg);
    }

    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  const counts = {
    all: tasks.length,
    active: tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              TaskFlow
            </h1>
            <p className="text-xs text-slate-500">
              Team Workspace &middot; Connected to Neon Postgres
            </p>
          </div>
        </div>

        <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
          {counts.active} active
        </span>
      </header>

      <main className="space-y-5">
        <TaskForm onAddTask={handleAddTask} />

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <span>{error}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void fetchTasks()}
                className="cursor-pointer rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
                className="cursor-pointer rounded-md px-1.5 py-0.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <TaskFilters
          activeFilter={filter}
          counts={counts}
          onChangeFilter={setFilter}
        />

        <section aria-label="Task list">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white p-8 text-center">
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"
                aria-hidden="true"
              />
              <p className="text-sm text-slate-600">Loading tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                {filter === "all"
                  ? "No tasks yet"
                  : filter === "active"
                    ? "No active tasks"
                    : "No completed tasks"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {filter === "all"
                  ? "Add your first task above to get started."
                  : "Switch filters above or add a new task."}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onUpdate={handleUpdateTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
