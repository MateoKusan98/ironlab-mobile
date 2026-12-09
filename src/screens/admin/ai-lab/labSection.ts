import type { AdminUserState } from '../../../services/ai-coach.service';
import { WEEKDAYS } from './aiLab.constants';

/**
 * Run one admin action: `key` drives that button's spinner, `successMsg` (optional)
 * is alerted on success, and the user's state is re-read afterwards either way.
 */
export type RunAction = (key: string, fn: () => Promise<void>, successMsg?: string) => Promise<void>;

export type LabSectionProps = {
  state: AdminUserState;
  uid: string;
  busy: string | null;
  run: RunAction;
};

/** The user's training days in slot order, and where today falls before any test offset. */
export function cycleSlots(state: AdminUserState | null) {
  // Slots are Monday-anchored on the backend (WEEK_DAY_ORDER), so sort the same way
  // here — the raw trainingDays array is in onboarding-entry order and would mislabel
  // which weekday each slot maps to.
  const sortedDays = state?.trainingDays
    ? [...state.trainingDays].sort((a, b) => WEEKDAYS.indexOf(a) - WEEKDAYS.indexOf(b))
    : [];
  const cycleN = sortedDays.length || 4;
  // cycleSlot from getState already includes the saved offset; back it out to find
  // the natural (offset-0) calendar slot so the override chips preview correctly.
  const naturalSlot = state
    ? ((state.cycleSlot - (state.testCycleSlotOffset ?? 0)) % cycleN + cycleN) % cycleN
    : 0;
  return { sortedDays, cycleN, naturalSlot };
}
