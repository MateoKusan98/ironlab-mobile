import type { WorkoutSession } from '../../../services/session.service';

/** Monday-first: index 0 = Monday … 6 = Sunday, the same order as the strip. */
export const DAY_KEYS = ['history.monday', 'history.tuesday', 'history.wednesday', 'history.thursday', 'history.friday', 'history.saturday', 'history.sunday'] as const;

const DAY_NAME_TO_IDX: Record<string, number> = {
  monday: 0, tuesday: 1, wednesday: 2, thursday: 3, friday: 4, saturday: 5, sunday: 6,
};
const DAYS_PER_WEEK = 7;
const EXERCISES_SHOWN = 3;

/** JS getDay() is Sunday-first; the history strip is Monday-first. */
function mondayFirstIndex(d: Date): number {
  const day = d.getDay();
  return day === 0 ? 6 : day - 1;
}

/** Monday 00:00 → Sunday 23:59:59.999 of the week `offset` weeks from the one containing `now`. */
export function weekRange(offset: number, now: Date = new Date()): { start: Date; end: Date } {
  const start = new Date(now);
  start.setDate(now.getDate() - mondayFirstIndex(now) + offset * DAYS_PER_WEEK);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + DAYS_PER_WEEK - 1);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

/** A session belongs to the day it was finished on (started, if it never finished). */
export function sessionDate(s: WorkoutSession): Date {
  return new Date(s.completedAt ?? s.startedAt);
}

/** Sessions inside [start, end], keyed by Monday-first day index. */
export function sessionsByDay(sessions: WorkoutSession[], start: Date, end: Date): Map<number, WorkoutSession[]> {
  const map = new Map<number, WorkoutSession[]>();
  for (const s of sessions) {
    const d = sessionDate(s);
    if (d < start || d > end) continue;
    const key = mondayFirstIndex(d);
    map.set(key, [...(map.get(key) ?? []), s]);
  }
  return map;
}

/** Profile training days ("Monday", …) → Monday-first indices; unknown names are dropped. */
export function plannedDayIndices(trainingDays: string[]): Set<number> {
  return new Set(trainingDays.map((d) => DAY_NAME_TO_IDX[d.toLowerCase()]).filter((i) => i !== undefined));
}

export function hasPR(session: WorkoutSession): boolean {
  return session.sets.some((x) => x.isPR);
}

const byLoggedAt = (a: { loggedAt?: string | null }, b: { loggedAt?: string | null }) =>
  new Date(a.loggedAt ?? 0).getTime() - new Date(b.loggedAt ?? 0).getTime();

export function completedSetsInOrder(session: WorkoutSession) {
  return session.sets.filter((s) => s.isCompleted).sort(byLoggedAt);
}

export function prSetsInOrder(session: WorkoutSession) {
  return session.sets.filter((s) => s.isPR && s.isCompleted).sort(byLoggedAt);
}

export function sessionStats(session: WorkoutSession) {
  const completed = completedSetsInOrder(session);
  const exercises = [...new Set(completed.map((s) => s.exerciseName))];
  const volume = completed.reduce((sum, s) => sum + (s.weightUsed ?? 0) * (s.repsCompleted ?? 0), 0);
  return {
    exercises: exercises.length,
    sets: completed.length,
    volume,
    hasPR: completed.some((s) => s.isPR),
    topExerciseNames: exercises.slice(0, EXERCISES_SHOWN),
    extraCount: Math.max(0, exercises.length - EXERCISES_SHOWN),
  };
}

export interface WeekTotals {
  sessions: number;
  sets: number;
  /** kg — convert for display. */
  volume: number;
  /** Days with at least one PR set, not PR sets: two PRs on Tuesday is one PR day. */
  prDays: number;
}

export function weekTotals(byDay: Map<number, WorkoutSession[]>): WeekTotals {
  const days = Array.from(byDay.values());
  const all = days.flat();
  const stats = all.map(sessionStats);
  return {
    sessions: all.length,
    sets: stats.reduce((sum, s) => sum + s.sets, 0),
    volume: stats.reduce((sum, s) => sum + s.volume, 0),
    prDays: days.filter((arr) => arr.some(hasPR)).length,
  };
}
