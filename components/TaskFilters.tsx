"use client";

import type { TaskFilter } from "@/types/task";

interface TaskFiltersProps {
  activeFilter: TaskFilter;
  counts: {
    all: number;
    active: number;
    completed: number;
  };
  onChangeFilter: (filter: TaskFilter) => void;
}

const FILTER_OPTIONS: { value: TaskFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export function TaskFilters({
  activeFilter,
  counts,
  onChangeFilter,
}: TaskFiltersProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter tasks"
      className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1"
    >
      {FILTER_OPTIONS.map(({ value, label }) => {
        const isActive = activeFilter === value;
        const count = counts[value];

        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChangeFilter(value)}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none sm:text-sm ${
              isActive
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>{label}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none font-semibold ${
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "bg-slate-200/80 text-slate-600"
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
