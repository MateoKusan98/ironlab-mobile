import { isLocalToday } from '../../utils/localDate';

/** StartSession route flags that aim the athlete at a different slot than the stored plan targets. */
export interface SlotOverrideFlags {
  makeUp?: boolean;
  skipNext?: boolean;
  trainAhead?: boolean;
}

export interface PlanFreshnessInput {
  /** Server timestamp of the stored plan (UTC ISO), or null when there is none. */
  generatedAt: string | null | undefined;
  /** The athlete has a coach, so their session is the coach-approved draft. */
  coached: boolean;
  flags: SlotOverrideFlags | undefined;
}

/**
 * Should StartSession generate a fresh plan before the athlete trains?
 *
 * Yes when there is no plan from today, or when a slot-override flag is set:
 * making up a missed day, skipping the next slot, or training ahead after today's
 * session is done. In all three cases the stored plan targets the wrong day, and
 * the "plan is from today" guard must not suppress the replacement. Training twice
 * in one calendar day is the case it would otherwise mishandle: it re-serves the
 * session that was just finished.
 *
 * A coached athlete NEVER generates here. Their session came from the coach. A
 * session approved at 20:00 last night has yesterday's generatedAt, so the
 * freshness check would read it as stale and silently replace the exact thing a
 * human signed off. This is the gate the whole review flow exists for.
 *
 * The pre-flight fatigue gate and the generation itself both ask this question.
 * They used to carry two hand-written copies of it, and both compared UTC days
 * (`generatedAt.startsWith(utcToday)`); see isLocalToday.
 */
export function shouldRegeneratePlan({ generatedAt, coached, flags }: PlanFreshnessInput): boolean {
  if (coached) return false;
  const targetsAnotherSlot = flags?.makeUp === true || flags?.skipNext === true || flags?.trainAhead === true;
  return targetsAnotherSlot || !isLocalToday(generatedAt);
}
