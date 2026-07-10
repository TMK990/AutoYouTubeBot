"use client";

import { ListTodo, RotateCcw, Settings2, Sparkles } from "lucide-react";
import { formatDisplayDate } from "@/lib/date";

export default function Header({
  today,
  editMode,
  aiOpen,
  onToggleEdit,
  onToggleAI,
  onResetToday,
}: {
  today: string;
  editMode: boolean;
  aiOpen: boolean;
  onToggleEdit: () => void;
  onToggleAI: () => void;
  onResetToday: () => void;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
          <ListTodo className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-white sm:text-xl">Founder Task Tracker</h1>
          <p className="text-xs text-white/40 sm:text-sm">{formatDisplayDate(today)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={onResetToday}
          className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-white/60 transition-colors hover:border-white/20 hover:text-white sm:text-sm"
          title="Clear today's checkmarks and start over"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Day
        </button>
        <button
          onClick={onToggleEdit}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
            editMode
              ? "border-violet-400/40 bg-violet-500/15 text-violet-300"
              : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/20 hover:text-white"
          }`}
        >
          <Settings2 className="h-3.5 w-3.5" />
          Edit Tasks
        </button>
        <button
          onClick={onToggleAI}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
            aiOpen
              ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
              : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/20 hover:text-white"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          AI Assistant
        </button>
      </div>
    </header>
  );
}
