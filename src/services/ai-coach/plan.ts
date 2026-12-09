import { api } from '../api';
import { PLAN_GEN_TIMEOUT_MS } from './timeouts';

/**
 * The next session and the block it sits in: generation, the plan read, in-workout
 * load help, and the athlete-set schedule (training days, competition, recovery weeks).
 */

/**
 * How a computed load was arrived at, exactly as the pass that set it recorded them.
 * Present only for the movements the load system actually owns — the competition lifts
 * and their variations — and absent on deload/taper/realization days, which own their
 * loads through their own clamps.
 */
export interface LoadBasisView {
  /** The 1RM (or e1RM) the weight was priced from, before the role discount. */
  anchor: number;
  anchorSource: 'stored-1rm' | 'own-e1rm' | 'variation-ratio' | 'earned-step' | 'low-rep-ceiling';
  /** 'heavy' | 'secondary' | 'volume' | 'technique', or null on a day with no role. */
  role: string | null;
  roleMultiplier: number;
  targetRpe: number;
  rpeParts: { phase: number; weeklyRamp: number; frequencyDamping: number };
  incrementKg: number;
  reps: number;
  /**
   * Set when the athlete's own logged sets estimate a materially higher max than the one
   * this load was priced from. The one thing on the card they can fix themselves.
   */
  stale: { storedAnchor: number; demonstratedE1Rm: number; deltaKg: number; deltaPct: number } | null;
}

export interface SubstituteTarget {
  name: string;
  reps: number;
  rpe: number;
  weight: number | null;
  source: string;
}

/**
 * A mid-session load cut. Downward only, by construction — the backend has no branch
 * that raises a weight inside a workout, because one good set is one observation.
 */
export interface InSessionAdjustment {
  /**
   * cut_load: drop the remaining sets to suggestedWeight. end_lift: the set passed its RPE
   * ceiling (high-frequency v2) — stop this lift for today. Absent on older servers = cut_load.
   */
  action?: 'cut_load' | 'end_lift';
  /** The ceiling that was passed, on end_lift. */
  rpeCeiling?: number;
  exercise: string;
  currentWeight: number;
  suggestedWeight: number;
  cutKg: number;
  cutPct: number;
  observedRpe: number;
  targetRpe: number;
  /** Today's max, inverted from the set just logged. */
  observedE1Rm: number;
  /** The max the load was originally priced from. */
  plannedAnchor: number;
  remainingSets: number;
  /** The honest recomputation was larger and got bounded — treat as a bad day, not a number. */
  capped: boolean;
}

export interface NextSessionExercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
  rpe?: number;
  weightPerc?: number;
  cue?: string;
  loadBasis?: LoadBasisView;
  /**
   * This movement is loaded by hanging plates on a barbell, so `weight` can be
   * drawn as a loaded bar. Derived server-side from the equipment rule table (the
   * one place movement modality is written down) and absent — never false — for
   * anything it does not recognise.
   */
  barLoaded?: boolean;
}

/**
 * The athlete's bar and the plates their gym implies, resolved server-side from the
 * equipment capability model. Null when there is no barbell to draw. Presentational
 * only — see `utils/plateMath`.
 */
export interface BarLoading {
  barKg: number;
  plates: number[];
  /** The same venue in pounds — a 45lb bar and pound plates (see units/weight.ts). */
  lb?: { bar: number; plates: number[] };
}

/** Schedule + big-3 frequency the coach infers from recent logged sessions. */
export interface SuggestedConstraints {
  trainingDays: string[] | null;
  sessionsPerWeek: number | null;
  avgSessionMinutes: number | null;
  squatFrequencyPerWeek: number | null;
  benchFrequencyPerWeek: number | null;
  deadliftFrequencyPerWeek: number | null;
  sessionCount: number;
}

export interface NextSession {
  focus: string;
  exercises: NextSessionExercise[];
  /** 3-sentence coach rationale: key insight, why this load/focus, what to watch. */
  coachsCall?: string;
}

export interface RecoveryWeekStatus {
  // 'taper' is the one mode that is NOT a deload — volume down, intensity held.
  mode: RecoveryMode;
  until: string; // YYYY-MM-DD — the day hard training resumes (taper: the peak day)
  resumeWeek: number | null; // phase week that replays on return (null in comp prep)
}

/** GET /ai-coach/plan — the next session plus everything the plan screen frames it with. */
export interface CoachPlanState {
  plan: string | null;
  generatedAt: string | null;
  nextSessionJson: NextSession | null;
  trainingDays: string[] | null;
  competitionDate: string | null;
  competitionType: string | null;
  blockIntent: string | null;
  injuryHandling: string | null;
  activeInjuries: { id: string; exerciseName: string | null; description: string }[];
  trainingWeek: number | null;
  sessionInWeek: number | null;
  sessionsPerCycle: number | null;
  missedSession: { day: string; lifts: string[] } | null;
  catchUpRecommendation: 'make_up' | 'skip' | null;
  nextScheduledDay: string | null;
  skipAheadDay: string | null;
  completedToday: boolean;
  regenerating: boolean;
  recoveryWeek: RecoveryWeekStatus | null;
  barLoading: BarLoading | null;
}

export type RecoveryMode = 'recovery' | 'vacation' | 'taper';

export interface RecoveryWeekStarted {
  until: string;
  resumePhase: string;
  resumeWeek: number | null;
  mode: RecoveryMode;
  compCountdownContinues: boolean;
  fatigueWarning: string | null;
}

export const planApi = {
  generatePlan: async (readiness?: { mood?: string; energyLevel?: number; sleepHours?: number }, note?: string, makeUp?: boolean, skipNext?: boolean, fatigueDecision?: 'accept' | 'dismiss'): Promise<string> => {
    const { data } = await api.post<{ data: { plan: string } }>('/ai-coach/generate-plan', { ...readiness ?? {}, ...(note ? { note } : {}), ...(makeUp ? { makeUp: true } : {}), ...(skipNext ? { skipNext: true } : {}), ...(fatigueDecision ? { fatigueDecision } : {}) }, { timeout: PLAN_GEN_TIMEOUT_MS });
    return data.data.plan;
  },

  getPlan: async (): Promise<CoachPlanState> => {
    const { data } = await api.get<{ data: CoachPlanState }>('/ai-coach/plan');
    return data.data;
  },

  /**
   * "That set was RPE 9 against a target of 7 — what should the rest be?"
   *
   * Free, LLM-free and CUT-ONLY: the backend returns a lighter weight or nothing at all.
   * Never blocks a logged set — the caller treats any failure as "no suggestion".
   */
  getInSessionAdjustment: async (sessionId: string, exercise: string): Promise<InSessionAdjustment | null> => {
    const { data } = await api.get<{ data: { adjustment: InSessionAdjustment | null } }>(
      '/ai-coach/in-session-adjust',
      { params: { sessionId, exercise } },
    );
    return data.data.adjustment;
  },

  /**
   * Fresh reps and load for a movement swapped in mid-workout, priced from the athlete's
   * own history by the same rules as the plan. `weight` is null for a movement never
   * performed — the athlete works up and logs it. Free and LLM-free.
   */
  getSubstituteTarget: async (exercise: string, reps: number, rpe?: number): Promise<SubstituteTarget> => {
    const { data } = await api.get<{ data: SubstituteTarget }>(
      '/ai-coach/substitute-target',
      { params: { exercise, reps, ...(rpe != null ? { rpe } : {}) } },
    );
    return data.data;
  },

  /**
   * "Life fell apart" reset, or a peak-preserving unload. 'recovery' turns the rest of
   * this week into light deload sessions and replays the interrupted phase week from
   * Monday; 'vacation' pauses the plan for `days` days (no logging expected, no make-up
   * debt) and replays on return; 'taper' cuts volume for a few days while HOLDING load
   * so the peak week lands at the end of the window instead of being trained tired.
   * Omit `days` to let each mode apply its own default.
   */
  triggerRecoveryWeek: async (mode: RecoveryMode, days?: number): Promise<RecoveryWeekStarted> => {
    const { data } = await api.post<{ data: RecoveryWeekStarted }>(
      '/ai-coach/recovery-week',
      { mode, ...(days ? { days } : {}) },
    );
    return data.data;
  },

  cancelRecoveryWeek: async (): Promise<void> => {
    await api.delete('/ai-coach/recovery-week');
  },

  setInjuryPreference: async (handling: 'replace' | 'remove' | 'reduce'): Promise<void> => {
    await api.post('/ai-coach/injury-preference', { handling });
  },

  getSuggestedConstraints: async (): Promise<SuggestedConstraints | null> => {
    try {
      const { data } = await api.get<{ data: SuggestedConstraints }>('/ai-coach/suggested-constraints');
      return data.data;
    } catch {
      return null;
    }
  },

  saveTrainingDays: async (days: string[]): Promise<void> => {
    await api.post('/ai-coach/profile', { trainingDays: days });
  },

  setCompetitionDate: async (date: string, type: 'meet' | 'pr_test'): Promise<void> => {
    await api.post('/ai-coach/competition', { date, type });
  },

  clearCompetitionDate: async (): Promise<void> => {
    await api.delete('/ai-coach/competition');
  },

  /**
   * Switch between the default peak-on-a-timer cycle and an open-ended offseason.
   * Offseason waves accumulation <-> intensification and never auto-enters peaking —
   * the athlete calls the peak themselves with triggerPeak().
   */
  setBlockIntent: async (intent: 'offseason' | 'default'): Promise<{ blockIntent: string | null }> => {
    const { data } = await api.post<{ data: { blockIntent: string | null } }>('/ai-coach/block-intent', { intent });
    return data.data;
  },

  /**
   * "I'm ready to test my maxes." The server schedules a PR test one run-in out and
   * hands the block clock to the comp countdown, which sequences intensification ->
   * peaking -> taper and clears itself afterwards.
   */
  triggerPeak: async (): Promise<{ date: string; weeksOut: number }> => {
    const { data } = await api.post<{ data: { date: string; weeksOut: number } }>('/ai-coach/peak-now', {});
    return data.data;
  },
};
