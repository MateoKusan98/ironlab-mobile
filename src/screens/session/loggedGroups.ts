import type { SessionSet } from '../../services/session.service';

/**
 * Which card a logged set belongs to, when a workout is rebuilt from the plan.
 *
 * 2026-12-22 prod: a v2 day prescribes the same lift twice — "Back Squat 1×3 @170"
 * (the benchmark) then "Back Squat 5×3 @165" (the back-offs). The rebuild matched
 * logged sets to the plan BY NAME, so both squat cards claimed all six squat sets,
 * carrying the same server ids. The athlete saw five "extra" sets on the benchmark
 * card, removed them with ✕ — and every ✕ deleted a real back-off set on the server.
 * Ten sets of his Monday (5×165 squat, 5×112.5 bench) were gone; the second card's ✕
 * then answered "Set not found".
 *
 * A logged set is now matched by the card it was logged under — its exerciseOrder AND
 * its name — and every logged group goes to exactly ONE card. Two cards can never
 * share a server row, so no ✕ on one card can delete a set shown on another.
 */

export interface LoggedGroup {
  name: string;
  order: number;
  sets: SessionSet[];
}

interface PlannedName {
  name: string;
}

export interface LoggedAssignment {
  /** Logged groups per planned card, by plan index. */
  byPlanIndex: LoggedGroup[][];
  /** Groups no planned card owns — exercises added mid-workout. */
  offPlan: LoggedGroup[];
}

/** Logged sets as the cards they were logged under, in session order. */
export function groupLoggedSets(serverSets: SessionSet[]): LoggedGroup[] {
  const groups = new Map<string, LoggedGroup>();
  for (const s of serverSets) {
    const key = `${s.exerciseOrder}\u0000${s.exerciseName}`;
    const group = groups.get(key) ?? { name: s.exerciseName, order: s.exerciseOrder, sets: [] };
    group.sets.push(s);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => a.order - b.order);
}

/**
 * Hand each logged group to one planned card, most specific match first:
 *   1. the card at the same position with the same name (the normal case, and the
 *      only one that can tell two cards of the same lift apart);
 *   2. the first card of that name that has nothing logged yet (positions shifted
 *      because an exercise was added or removed before this one was logged);
 *   3. the first card of that name (more groups of a lift than the plan has cards —
 *      the sets join that card rather than vanish).
 * Anything left is off-plan.
 */
export function assignLoggedToPlan(planned: PlannedName[], groups: LoggedGroup[]): LoggedAssignment {
  const byPlanIndex: LoggedGroup[][] = planned.map(() => []);
  const unplaced: LoggedGroup[] = [];

  for (const group of groups) {
    const samePosition = planned[group.order]?.name === group.name ? group.order : -1;
    if (samePosition >= 0 && byPlanIndex[samePosition].length === 0) byPlanIndex[samePosition].push(group);
    else unplaced.push(group);
  }

  const offPlan: LoggedGroup[] = [];
  for (const group of unplaced) {
    const free = planned.findIndex((pe, i) => pe.name === group.name && byPlanIndex[i].length === 0);
    const target = free >= 0 ? free : planned.findIndex((pe) => pe.name === group.name);
    if (target >= 0) byPlanIndex[target].push(group);
    else offPlan.push(group);
  }
  return { byPlanIndex, offPlan };
}

/** A card's logged sets in the order they were logged under it. */
export function setsOf(groups: LoggedGroup[]): SessionSet[] {
  return [...groups]
    .sort((a, b) => a.order - b.order)
    .flatMap((g) => [...g.sets].sort((a, b) => a.setNumber - b.setNumber));
}
