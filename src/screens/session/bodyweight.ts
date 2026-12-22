/**
 * Bodyweight sets and the 0 kg set.
 *
 * The weight on a set is the EXTERNAL load: 0 on a bodyweight movement means bodyweight,
 * a number means load added to it (a belt on a pull-up). On a loaded movement 0 means
 * nobody typed the weight. 2026-12-22 prod: every 0 kg set in the log was a "work up and
 * log it" accessory (Leg Curl, Triceps Pushdown, Seated Cable Row) whose row the app had
 * prefilled with "0" — ticked as-is, so the movement never got a load the next session
 * could be priced from.
 */
import type { Exercise, LocalSet } from './workoutState';

/**
 * Movements trained with the body as the load. Mirrors the backend's list in
 * strength-v2/session-card.ts (BODYWEIGHT_MOVEMENT), which prescribes these as
 * "bodyweight" — keep the two in step.
 */
export const BODYWEIGHT_MOVEMENT = /pull.?up|chin.?up|\bdips?\b|push.?up|leg raise|knee raise|ab wheel|rollout|plank|dead bug|hollow/i;

/** Shown in a bodyweight set's weight field, empty or done. */
export const BODYWEIGHT_LABEL = 'BW';

/** Bodyweight by name, or because the athlete said so for this movement this session. */
export function isBodyweight(ex: Pick<Exercise, 'name' | 'bodyweight'>): boolean {
  return !!ex.bodyweight || BODYWEIGHT_MOVEMENT.test(ex.name);
}

/** No load typed: blank, or a number that is not above zero. */
export function hasNoLoad(weight: string): boolean {
  const kg = parseFloat(weight);
  return !weight.trim() || !Number.isFinite(kg) || kg <= 0;
}

/** Ticking this set must ask first: a loaded movement with no weight on it. */
export function needsWeightConfirm(ex: Pick<Exercise, 'name' | 'bodyweight'>, set: Pick<LocalSet, 'weight'>): boolean {
  return !isBodyweight(ex) && hasNoLoad(set.weight);
}

/** The set as a bodyweight set: no load typed is logged as 0 added load. */
export function asBodyweight<T extends Pick<LocalSet, 'weight'>>(set: T): T {
  return hasNoLoad(set.weight) ? { ...set, weight: '0' } : set;
}
