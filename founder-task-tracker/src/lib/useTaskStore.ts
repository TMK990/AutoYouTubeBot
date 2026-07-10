"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { todayKey, dateKeyMinusDays } from "./date";
import { loadState, saveState } from "./storage";
import { computeStreak } from "./streak";
import { AppState, DailyLog, Task } from "./types";

function recomputeAllCompleted(log: DailyLog, tasks: Task[]): DailyLog {
  const activeIds = new Set(tasks.map((t) => t.id));
  const completedTaskIds = log.completedTaskIds.filter((id) => activeIds.has(id));
  return {
    ...log,
    completedTaskIds,
    allCompleted: tasks.length > 0 && completedTaskIds.length === tasks.length,
  };
}

export function useTaskStore() {
  const [state, setState] = useState<AppState>({ tasks: [], logs: {}, bestStreak: 0 });
  const [hydrated, setHydrated] = useState(false);
  const [today, setToday] = useState(todayKey());

  useEffect(() => {
    // Deferred to an effect (rather than a lazy initializer) so the server-
    // rendered markup matches the client's first render before localStorage loads.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  // Detect day rollover while the app stays open (e.g. left open overnight).
  useEffect(() => {
    const interval = setInterval(() => {
      const key = todayKey();
      setToday((prev) => (prev === key ? prev : key));
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  const todayLog: DailyLog = useMemo(() => {
    const existing = state.logs[today];
    const base: DailyLog = existing ?? { date: today, completedTaskIds: [], allCompleted: false };
    return recomputeAllCompleted(base, state.tasks);
  }, [state.logs, today, state.tasks]);

  const streakInfo = useMemo(
    () => computeStreak({ ...state.logs, [today]: todayLog }, today, state.bestStreak),
    [state.logs, state.bestStreak, today, todayLog]
  );

  const commitLog = useCallback((log: DailyLog) => {
    setState((prev) => {
      const nextLogs = { ...prev.logs, [log.date]: log };
      const info = computeStreak(nextLogs, today, prev.bestStreak);
      return { ...prev, logs: nextLogs, bestStreak: Math.max(prev.bestStreak, info.currentStreak) };
    });
  }, [today]);

  const toggleTask = useCallback(
    (taskId: string) => {
      const isDone = todayLog.completedTaskIds.includes(taskId);
      const completedTaskIds = isDone
        ? todayLog.completedTaskIds.filter((id) => id !== taskId)
        : [...todayLog.completedTaskIds, taskId];
      commitLog(
        recomputeAllCompleted({ date: today, completedTaskIds, allCompleted: false }, state.tasks)
      );
    },
    [todayLog, commitLog, today, state.tasks]
  );

  const resetToday = useCallback(() => {
    commitLog({ date: today, completedTaskIds: [], allCompleted: false });
  }, [commitLog, today]);

  const addTask = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, { id: crypto.randomUUID(), name: trimmed, createdAt: new Date().toISOString() }],
    }));
  }, []);

  const renameTask = useCallback((taskId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, name: trimmed } : t)),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
      logs: Object.fromEntries(
        Object.entries(prev.logs).map(([date, log]) => [
          date,
          recomputeAllCompleted(log, prev.tasks.filter((t) => t.id !== taskId)),
        ])
      ),
    }));
  }, []);

  const reorderTasks = useCallback((orderedIds: string[]) => {
    setState((prev) => ({
      ...prev,
      tasks: orderedIds
        .map((id) => prev.tasks.find((t) => t.id === id))
        .filter((t): t is Task => Boolean(t)),
    }));
  }, []);

  const recentHistory = useMemo(() => {
    const days: { date: string; completed: number; total: number; allCompleted: boolean }[] = [];
    for (let i = 0; i < 14; i++) {
      const key = i === 0 ? today : dateKeyMinusDays(today, i);
      const log = key === today ? todayLog : state.logs[key];
      days.push({
        date: key,
        completed: log?.completedTaskIds.length ?? 0,
        total: state.tasks.length,
        allCompleted: log?.allCompleted ?? false,
      });
    }
    return days;
  }, [state.logs, state.tasks, today, todayLog]);

  return {
    hydrated,
    today,
    tasks: state.tasks,
    todayLog,
    streakInfo,
    recentHistory,
    toggleTask,
    resetToday,
    addTask,
    renameTask,
    deleteTask,
    reorderTasks,
  };
}
