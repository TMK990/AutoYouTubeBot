import { AppState } from "./types";

const STORAGE_KEY = "founder-task-tracker/v1";

const DEFAULT_STATE: AppState = {
  tasks: [
    { id: "seed-1", name: "Ship one meaningful improvement", createdAt: new Date().toISOString() },
    { id: "seed-2", name: "Talk to a customer or user", createdAt: new Date().toISOString() },
    { id: "seed-3", name: "Review numbers / metrics", createdAt: new Date().toISOString() },
  ],
  logs: {},
  bestStreak: 0,
};

export function loadState(): AppState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      tasks: parsed.tasks ?? DEFAULT_STATE.tasks,
      logs: parsed.logs ?? {},
      bestStreak: parsed.bestStreak ?? 0,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage unavailable (private mode, quota, etc.) — fail silently
  }
}
