"use client";

import { useState, type FormEvent } from "react";
import type { Task } from "@/types/task";

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => Promise<void>;
  onUpdate: (id: string, title: string, description?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TaskItem({
  task,
  onToggle,
  onUpdate,
  onDelete,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description ?? "");
  const [editError, setEditError] = useState("");

  function handleStartEdit() {
    setEditTitle(task.title);
    setEditDescription(task.description ?? "");
    setEditError("");
    setIsConfirmingDelete(false);
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setIsEditing(false);
    setEditError("");
  }

  async function handleSaveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = editTitle.trim();

    if (!trimmedTitle) {
      setEditError("Task title cannot be empty.");
      return;
    }

    const trimmedDesc = editDescription.trim();
    setIsBusy(true);
    try {
      await onUpdate(task.id, trimmedTitle, trimmedDesc || undefined);
      setIsEditing(false);
      setEditError("");
    } catch {
      // Error banner is shown by TaskFlowApp
    } finally {
      setIsBusy(false);
    }
  }

  async function handleToggleClick() {
    setIsBusy(true);
    try {
      await onToggle(task.id);
    } catch {
      // Error banner is shown by TaskFlowApp
    } finally {
      setIsBusy(false);
    }
  }

  async function handleConfirmDelete() {
    setIsBusy(true);
    try {
      await onDelete(task.id);
    } catch {
      setIsBusy(false);
    }
  }

  if (isEditing) {
    return (
      <li className="rounded-xl border border-indigo-200 bg-white p-4 shadow-xs">
        <form onSubmit={handleSaveEdit} className="space-y-3" noValidate>
          <div>
            <label
              htmlFor={`edit-title-${task.id}`}
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Title <span className="text-rose-600">*</span>
            </label>
            <input
              id={`edit-title-${task.id}`}
              type="text"
              value={editTitle}
              disabled={isBusy}
              onChange={(e) => {
                setEditTitle(e.target.value);
                if (editError) setEditError("");
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:opacity-60"
              autoFocus
            />
            {editError && (
              <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                {editError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`edit-desc-${task.id}`}
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id={`edit-desc-${task.id}`}
              rows={2}
              value={editDescription}
              disabled={isBusy}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Optional description..."
              className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleCancelEdit}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {isBusy ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300">
      <div className="flex items-start gap-3">
        <button
          type="button"
          role="checkbox"
          disabled={isBusy}
          aria-checked={task.completed}
          aria-label={`Mark "${task.title}" as ${task.completed ? "incomplete" : "complete"}`}
          onClick={handleToggleClick}
          className={`mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60 ${
            task.completed
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-slate-300 bg-white text-transparent hover:border-indigo-500"
          }`}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <h3
            className={`text-sm font-semibold break-words sm:text-base ${
              task.completed ? "text-slate-400 line-through" : "text-slate-900"
            }`}
          >
            {task.title}
          </h3>
          {task.description && (
            <p
              className={`mt-1 text-sm break-words ${
                task.completed ? "text-slate-400" : "text-slate-600"
              }`}
            >
              {task.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            task.completed
              ? "bg-emerald-50 text-emerald-700"
              : "bg-indigo-50 text-indigo-700"
          }`}
        >
          {task.completed ? "Completed" : "Active"}
        </span>

        {isConfirmingDelete ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-rose-700">
              Delete this task?
            </span>
            <button
              type="button"
              disabled={isBusy}
              onClick={handleConfirmDelete}
              className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {isBusy ? "Deleting..." : "Confirm"}
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setIsConfirmingDelete(false)}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleStartEdit}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
            >
              Edit
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setIsConfirmingDelete(true)}
              className="cursor-pointer rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 disabled:opacity-60"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
