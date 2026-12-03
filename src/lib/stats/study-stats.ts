import type { UserStudyNote } from "@/lib/storage/user-studies";

export interface DailyActivityPoint {
  /** YYYY-MM-DD in local time */
  dateKey: string;
  /** Short weekday label, e.g. "Mon" */
  dayLabel: string;
  /** Number of studies created or updated on this day */
  count: number;
  isToday: boolean;
}

export interface StudyStats {
  totalStudies: number;
  completedCount: number;
  inProgressCount: number;
  totalSpacepetsApplied: number;
  streakDays: number;
  weeklyActivity: DailyActivityPoint[];
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function collectActiveDayKeys(studies: UserStudyNote[]): Map<string, number> {
  const counts = new Map<string, number>();

  for (const study of studies) {
    const stamp = study.updatedAt || study.createdAt;
    if (!stamp) continue;
    const parsed = new Date(stamp);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = toLocalDateKey(parsed);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  return counts;
}

/**
 * Computes consecutive days of study activity ending today (or yesterday if today has no study yet).
 */
export function computeStreakDays(
  dayCounts: Map<string, number>,
  now: Date = new Date()
): number {
  if (dayCounts.size === 0) return 0;

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toLocalDateKey(cursor);

  // If user hasn't studied yet today, check if yesterday keeps an active streak alive
  if (!dayCounts.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dayCounts.has(toLocalDateKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (dayCounts.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

/**
 * Builds 7 day buckets ending today using real study timestamps.
 */
export function buildWeeklyActivity(
  dayCounts: Map<string, number>,
  now: Date = new Date()
): DailyActivityPoint[] {
  const weekdayFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
  });
  const points: DailyActivityPoint[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - offset
    );
    const dateKey = toLocalDateKey(day);
    points.push({
      dateKey,
      dayLabel: weekdayFormatter.format(day),
      count: dayCounts.get(dateKey) || 0,
      isToday: offset === 0,
    });
  }

  return points;
}

export function computeStudyStats(
  studies: UserStudyNote[],
  now: Date = new Date()
): StudyStats {
  let completedCount = 0;
  let inProgressCount = 0;
  let totalSpacepetsApplied = 0;

  for (const study of studies) {
    if (study.status === "completed") completedCount += 1;
    else inProgressCount += 1;

    const answers = study.spacepetsAnswers || {};
    for (const entry of Object.values(answers)) {
      if (entry?.applied) {
        totalSpacepetsApplied += 1;
      }
    }
  }

  const dayCounts = collectActiveDayKeys(studies);

  return {
    totalStudies: studies.length,
    completedCount,
    inProgressCount,
    totalSpacepetsApplied,
    streakDays: computeStreakDays(dayCounts, now),
    weeklyActivity: buildWeeklyActivity(dayCounts, now),
  };
}
