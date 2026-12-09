import { aiCoachService, SessionDebrief } from '../../../services/ai-coach.service';

// The backend builds it in two beats: the measurements land within a second of the
// session being saved, the coach's read a few seconds later with the next session.
// So we poll rather than await — and we render the first beat immediately instead of
// making someone who has just finished a two-hour workout watch a spinner.
const DEBRIEF_POLL_MS = 1500;
/** How long we wait for the coach's read before letting the athlete go. */
const DEBRIEF_NOTE_TIMEOUT_MS = 25000;
/** …and how long for anything at all, after which the pipeline has clearly failed. */
const DEBRIEF_FIRST_TIMEOUT_MS = 12000;

/**
 * Polls until the coach's read arrives, the deadline passes, or the caller navigates
 * away. Calls `onUpdate` for every state it sees, so the facts render as soon as they
 * exist rather than at the end. Resolves to whether anything was found.
 */
export async function pollDebrief(
  sessionId: string,
  onUpdate: (d: SessionDebrief) => void,
  cancelled: () => boolean,
): Promise<boolean> {
  const startedAt = Date.now();
  let seen = false;
  while (!cancelled()) {
    const elapsed = Date.now() - startedAt;
    // Nothing at all after the first deadline means the pipeline failed; there is no
    // point holding the athlete for the full note timeout on a card that will never
    // come.
    if (elapsed > (seen ? DEBRIEF_NOTE_TIMEOUT_MS : DEBRIEF_FIRST_TIMEOUT_MS)) break;

    try {
      const d = await aiCoachService.getSessionDebrief(sessionId);
      if (cancelled()) return seen;
      if (d?.facts?.length) {
        seen = true;
        onUpdate(d);
        if (d.coachNote) return true;
      }
    } catch {
      // A failed poll is not a failed workout. Keep trying until the deadline.
    }
    await new Promise<void>((r) => { setTimeout(r, DEBRIEF_POLL_MS); });
  }
  return seen;
}
