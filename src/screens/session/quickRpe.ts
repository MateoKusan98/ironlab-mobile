import type { EffortFeel } from '../../services/session.service';

/**
 * The RPE choices offered as one-tap chips under the next set (QuickRpeChips).
 *
 * The chips exist so rating a set costs one touch instead of a keyboard — NOT so the
 * rating can be skipped. Nothing is pre-selected and nothing is filled in for the
 * athlete: an RPE they did not give would count as a hard set in the weekly volume
 * budget and feed the e1RM and PR checks, the same reason warm-ups are never logged.
 *
 * Five half-point steps centred on the prescription, because that is where an honest
 * rating lands almost every time; anything further out still goes through the RPE box.
 */

/** How many chips to show — enough for ±1 RPE around the target in half steps. */
const CHIP_COUNT = 5;
const RPE_STEP = 0.5;
// Below RPE 5 a set is not a working set the app reasons about; above 10 is not a rating.
const RPE_MIN = 5;
const RPE_MAX = 10;
// A set added mid-workout has no prescription to centre on: whole points cover the
// working range without making the athlete read ten chips.
const UNTARGETED_CHIPS = [6, 7, 8, 9, 10];

export function quickRpeOptions(targetRpe: number | undefined): number[] {
  if (targetRpe == null || !Number.isFinite(targetRpe)) return UNTARGETED_CHIPS;
  const centre = Math.round(targetRpe / RPE_STEP) * RPE_STEP;
  const half = Math.floor(CHIP_COUNT / 2) * RPE_STEP;
  // Slide the window rather than cut it at the ends, so a target of 9.5 still gets five
  // chips (8–10) instead of three.
  const low = Math.min(Math.max(centre - half, RPE_MIN), RPE_MAX - (CHIP_COUNT - 1) * RPE_STEP);
  return Array.from({ length: CHIP_COUNT }, (_, i) => low + i * RPE_STEP);
}

/** "8", "8.5" — how the RPE box would show the same number. */
export function formatRpe(rpe: number): string {
  return Number.isInteger(rpe) ? String(rpe) : rpe.toFixed(1);
}

/**
 * Light sets are rated coarsely: "easy" / "as planned" / "hard → a number".
 *
 * Nobody can tell RPE 4 from 5 (Mateo, 2026-12-22: "I don't know if I have 5 or 6 more
 * reps"), and the v2 block review moved the bar on half a point of exactly that guess. So a
 * set prescribed at or under this RPE asks only what can be answered; "hard" still asks for
 * a number, because near failure the number is real. Mirrors the backend's
 * COARSE_RATING_MAX_TARGET_RPE (session/effort-feel.ts).
 */
export const COARSE_RATING_MAX_TARGET_RPE = 6;
/** The numbers "hard" opens: the range where an athlete can tell one from the next. */
export const HARD_RPE_CHIPS = [6, 7, 8, 9, 10];

export type { EffortFeel };

/** One tap's answer: the RPE to show and send, and the coarse label it came from, if any. */
export interface QuickRating {
  rpe: string;
  effortFeel?: EffortFeel;
}

export function usesCoarseRating(targetRpe: number | undefined): targetRpe is number {
  return targetRpe != null && Number.isFinite(targetRpe) && targetRpe <= COARSE_RATING_MAX_TARGET_RPE;
}

/**
 * The number a coarse answer stands for — the SAME rule the server applies (it recomputes
 * from the stored target and ignores this): "as planned" = the target, "easy" = one under.
 * Shown locally so the set row and the in-session checks have a number to read.
 */
export function ratingForFeel(feel: EffortFeel, targetRpe: number): QuickRating {
  const rpe = feel === 'planned' ? targetRpe : Math.max(1, targetRpe - 1);
  return { rpe: formatRpe(rpe), effortFeel: feel };
}
