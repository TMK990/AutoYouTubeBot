import { dateKeyMinusDays } from "./date";
import { DailyLog, StreakInfo } from "./types";

export function computeStreak(
  logs: Record<string, DailyLog>,
  today: string,
  bestStreak: number
): StreakInfo {
  const todayComplete = logs[today]?.allCompleted ?? false;

  let streak = 0;
  let cursor = today;
  if (todayComplete) {
    streak = 1;
    cursor = dateKeyMinusDays(cursor, 1);
  } else {
    cursor = dateKeyMinusDays(cursor, 1);
  }

  while (logs[cursor]?.allCompleted) {
    streak += 1;
    cursor = dateKeyMinusDays(cursor, 1);
  }

  return {
    currentStreak: streak,
    bestStreak: Math.max(bestStreak, streak),
    todayComplete,
  };
}
