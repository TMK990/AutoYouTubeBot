export interface Task {
  id: string;
  name: string;
  createdAt: string;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  completedTaskIds: string[];
  allCompleted: boolean;
}

export interface AppState {
  tasks: Task[];
  logs: Record<string, DailyLog>;
  bestStreak: number;
}

export interface StreakInfo {
  currentStreak: number;
  bestStreak: number;
  todayComplete: boolean;
}
