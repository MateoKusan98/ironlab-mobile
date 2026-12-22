import { useEffect, useState } from 'react';
import { aiCoachService } from '../../../services/ai-coach.service';

/**
 * Profile fields strength engine v2 does not read: its week sets how often each lift is
 * trained. 2026-12-22: Mateo's settings still offered "Squat 2 / Bench 4 / Deadlift 2"
 * while his block had him squatting 3× and benching 5× — an edit there changed nothing.
 */
export const V2_IGNORED_PROFILE_FIELDS: ReadonlySet<string> = new Set([
  'squatFrequencyPerWeek', 'benchFrequencyPerWeek', 'deadliftFrequencyPerWeek',
]);

/**
 * Whether the athlete is on strength engine v2: the block endpoint returns a block only
 * for them. False while loading and on error — the legacy view is the safe default.
 */
export function useOnStrengthV2(): boolean {
  const [onV2, setOnV2] = useState(false);
  useEffect(() => {
    let alive = true;
    aiCoachService.getStrengthBlock()
      .then((b) => { if (alive) setOnV2(b != null); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return onV2;
}
