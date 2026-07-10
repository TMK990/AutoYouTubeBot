"use client";

import { Flame, Trophy } from "lucide-react";
import { StreakInfo } from "@/lib/types";

export default function StreakPanel({ streak }: { streak: StreakInfo }) {
  const isOnFire = streak.currentStreak >= 3;

  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-white/40">
            Current Streak
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-bold tabular-nums text-white sm:text-5xl">
              {streak.currentStreak}
            </span>
            <span className="text-sm text-white/40">
              day{streak.currentStreak === 1 ? "" : "s"}
            </span>
          </div>
        </div>
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border sm:h-16 sm:w-16 ${
            isOnFire
              ? "border-orange-500/30 bg-orange-500/10 text-orange-400"
              : "border-white/10 bg-white/5 text-white/30"
          }`}
        >
          <Flame className="h-7 w-7 sm:h-8 sm:w-8" fill={isOnFire ? "currentColor" : "none"} />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4 text-sm">
        <div className="flex items-center gap-1.5 text-white/50">
          <Trophy className="h-4 w-4 text-amber-400/80" />
          <span>Best: <span className="font-semibold text-white/80">{streak.bestStreak}</span></span>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            streak.todayComplete
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-white/5 text-white/40"
          }`}
        >
          {streak.todayComplete ? "Today complete" : "In progress"}
        </span>
      </div>
    </div>
  );
}
