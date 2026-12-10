"use client";

import { useState, type FormEvent } from "react";

interface TaskFormProps {
  onAddTask: (title: string, description?: string) => Promise<void>;
}

export function TaskForm({ onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError("Please enter a task title.");
      return;
    }

    const trimmedDesc = description.trim();
    setIsSubmitting(true);
    try {
      await onAddTask(trimmedTitle, trimmedDesc || undefined);
      setTitle("");
      setDescription("");
      setError("");
    } catch {
      // Error banner is handled by TaskFlowApp; keep form inputs intact for retry
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      noValidate
    >
      <div className="space-y-3">
        <div>
          <label
            htmlFor="task-title"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Task title <span className="text-rose-600">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            disabled={isSubmitting}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Finalize onboarding checklist"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:opacity-60"
          />
          {error && (
            <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
              {error}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Description <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="task-description"
            rows={2}
            value={description}
            disabled={isSubmitting}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, links, or acceptance notes..."
            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting ? "Adding..." : "Add Task"}
          </button>
        </div>
      </div>
    </form>
  );
}
