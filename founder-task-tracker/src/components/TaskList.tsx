"use client";

import { Check } from "lucide-react";
import { Task } from "@/lib/types";

export default function TaskList({
  tasks,
  completedTaskIds,
  onToggle,
}: {
  tasks: Task[];
  completedTaskIds: string[];
  onToggle: (id: string) => void;
}) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-white/40">
        No tasks yet. Open <span className="text-white/70">Edit Tasks</span> to add your first
        daily target.
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {tasks.map((task) => {
        const done = completedTaskIds.includes(task.id);
        return (
          <li key={task.id}>
            <button
              onClick={() => onToggle(task.id)}
              className={`group flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all ${
                done
                  ? "border-emerald-500/25 bg-emerald-500/[0.07]"
                  : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  done
                    ? "border-emerald-400 bg-emerald-400 text-black"
                    : "border-white/25 text-transparent group-hover:border-white/50"
                }`}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <span
                className={`text-sm sm:text-base ${
                  done ? "text-white/50 line-through" : "text-white/90"
                }`}
              >
                {task.name}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
