/**
 * Two decisions about a workout that is reopened rather than started.
 */

/**
 * Whether the plan on hand is still the one this workout was started from.
 *
 * 2026-12-22: resuming an open workout passed Home's CURRENT plan to the screen. A workout
 * started from a plan is always started after that plan was generated, so a plan generated
 * AFTER the workout began is a later one — the next day's, once yesterday's workout is
 * reopened to add the sets forgotten at the gym (Mateo does this most weeks). Rebuilt from
 * it, yesterday's workout showed today's exercises as blank rows beside yesterday's sets.
 * Without a plan the screen rebuilds from the logged sets alone, which is the true record.
 * Unknown times keep the plan: that is how it behaved before, and a draft (the normal case)
 * decides the structure anyway.
 */
export function planFitsSession(planGeneratedAt: string | null | undefined, sessionStartedAt: string | null | undefined): boolean {
  if (!planGeneratedAt || !sessionStartedAt) return true;
  const generated = Date.parse(planGeneratedAt);
  const started = Date.parse(sessionStartedAt);
  if (Number.isNaN(generated) || Number.isNaN(started)) return true;
  return generated <= started;
}

interface OpenSession {
  startedAt?: string | null;
  sets?: { isCompleted: boolean; loggedAt?: string | null }[] | null;
}

/** Sets already done in an open workout — the work a "start a new one" must never throw away. */
export function loggedSetCount(session: OpenSession): number {
  return (session.sets ?? []).filter((s) => s.isCompleted).length;
}

/**
 * Minutes from the start to the last logged set, for finishing an open workout from outside
 * it (no running timer to read). The server re-derives this anyway when the workout is
 * finished on a later day; this only matters for a same-day finish.
 */
export function minutesToLastSet(session: OpenSession): number {
  const started = Date.parse(session.startedAt ?? '');
  const last = Math.max(...(session.sets ?? []).map((s) => Date.parse(s.loggedAt ?? '')).filter((t) => !Number.isNaN(t)));
  if (Number.isNaN(started) || !Number.isFinite(last) || last <= started) return 1;
  return Math.max(1, Math.round((last - started) / 60_000));
}
