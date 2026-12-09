/**
 * Picking a competition / PR-test date. Pure, so both pickers share it: the sheet
 * on the plan screen (CompDateModal) and the questionnaire field (CompDateField).
 *
 * They were hand-written copies until 2026-12-09, and both turned the picked
 * month into a UTC day: "March" was saved as 28 February.
 */

export type CompetitionType = 'meet' | 'pr_test';

/** Quick picks, in weeks from today. */
export const COMPETITION_QUICK_WEEKS = [4, 8, 12, 16, 20, 24] as const;

/** Months offered in the month list, starting next month (the horizon both pickers had before the merge). */
const MONTHS_OFFERED = 14;

const MS_PER_DAY = 86_400_000;
const MS_PER_WEEK = 7 * MS_PER_DAY;

/**
 * A quick pick stores "today + N weeks", so reopening the picker a day later the
 * stored date no longer lands on the pick exactly. Within half a week it is still
 * the same choice.
 */
const QUICK_PICK_MATCH_DAYS = 3;

export function weeksFromNow(weeks: number, now: Date = new Date()): Date {
  return new Date(now.getTime() + weeks * MS_PER_WEEK);
}

/** The 1st of each offered month, as local midnight. */
export function upcomingMonths(now: Date = new Date()): Date[] {
  return Array.from({ length: MONTHS_OFFERED }, (_, i) => new Date(now.getFullYear(), now.getMonth() + i + 1, 1));
}

export function isQuickPickMatch(selected: Date | null, weeks: number, now: Date = new Date()): boolean {
  if (!selected) return false;
  return Math.abs(selected.getTime() - weeksFromNow(weeks, now).getTime()) < QUICK_PICK_MATCH_DAYS * MS_PER_DAY;
}

export function isSameMonth(selected: Date | null, month: Date): boolean {
  return selected !== null
    && selected.getFullYear() === month.getFullYear()
    && selected.getMonth() === month.getMonth();
}

/** Whole weeks left, rounded up: a meet 8 days out is "2 weeks away". */
export function weeksUntil(date: Date, now: Date = new Date()): number {
  return Math.ceil((date.getTime() - now.getTime()) / MS_PER_WEEK);
}
