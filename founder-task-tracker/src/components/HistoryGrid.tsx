"use client";

export interface HistoryDay {
  date: string;
  completed: number;
  total: number;
  allCompleted: boolean;
}

export default function HistoryGrid({ days }: { days: HistoryDay[] }) {
  const ordered = [...days].reverse();

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">
        Last 14 Days
      </p>
      <div className="flex flex-wrap gap-1.5">
        {ordered.map((day) => {
          const ratio = day.total > 0 ? day.completed / day.total : 0;
          const label = `${day.date}: ${day.completed}/${day.total} tasks`;
          let colorClass = "bg-white/[0.06]";
          if (day.allCompleted) colorClass = "bg-emerald-400";
          else if (ratio > 0) colorClass = "bg-emerald-400/30";
          return (
            <div
              key={day.date}
              title={label}
              className={`h-6 w-6 rounded-md ${colorClass} transition-colors sm:h-7 sm:w-7`}
            />
          );
        })}
      </div>
    </div>
  );
}
