import { api } from '../api';

/**
 * Read-mostly, LLM-free views of the athlete's own training: fatigue, PR forecast,
 * muscle volume and technique state.
 */

export type FatigueLevel = 'none' | 'mild' | 'elevated' | 'high';

export interface FatigueStatus {
  requiresAck: boolean;
  level: FatigueLevel;
  reasons: string[];
  /** True while an "I feel fine" dismissal is live (until the next logged session). */
  dismissed: boolean;
  /** The athlete may clear this alarm (elevated/high, not dismissed, not a scheduled deload). */
  canDismiss: boolean;
  /** This is a programmed deload week — planned recovery, not a reactive flag. */
  scheduledDeload: boolean;
  /** What the coach wants done about it — 'taper' when a max attempt is close enough
   *  that a deload would clear the fatigue but leave the athlete flat for it. */
  recommendation: FatigueRecommendation | null;
}

export interface FatigueRecommendation {
  action: 'taper' | 'deload' | 'trim';
  peak: { kind: 'competition' | 'pr_test' | 'block_peak'; daysAway: number | null; label: string } | null;
  headline: string;
  detail: string;
}

/** Mirrors backend muscle-volume.ts. */
export type MuscleStatus = 'not_enough' | 'optimal' | 'too_much';

export interface MuscleVolumeRow {
  muscle: string;
  label: string;
  /** Effective sets per week, averaged over completed non-recovery weeks. */
  weekly: number;
  /** Effective sets logged so far in the current week. */
  thisWeek: number;
  mev: number;
  mrv: number;
  status: MuscleStatus;
  /** Competition lifts this muscle builds. Empty = not a powerlifting priority. */
  supports: ('squat' | 'bench' | 'deadlift')[];
}

/** Mirrors backend ai-coach/technique.ts. See that module for what each field means. */
export interface TechniqueLift {
  /** Family key: 'squat' | 'bench' | 'deadlift', or a normalised movement name. */
  key: string;
  label: string;
  /** Non-null when the −10% can reach this movement's prescribed load. */
  compLift: 'squat' | 'bench' | 'deadlift' | null;
  exposures: number;
  /** Last form-check score out of 10, or null when never filmed. */
  score: number | null;
  scoredAtMs: number | null;
  flagged: boolean;
  /** A flag the athlete waived by hand; the score is still weak. */
  dismissed: boolean;
  loadMultiplier: number;
}

export interface MuscleVolumeSummary {
  rows: MuscleVolumeRow[];
  weeksMeasured: number;
  currentWeekStart: string;
  /** Movements the classifier could not place — shown so gaps are visible, not hidden. */
  unclassified: string[];
}

/** Mirrors backend pr-forecast.ts. See that module for what each verdict promises. */
export type PrVerdict = 'primed' | 'on_track' | 'hold' | 'not_today' | 'deferred' | 'insufficient_data';

export interface PrDriver {
  key: string;
  direction: 'positive' | 'negative' | 'neutral';
  detail: string;
}

export interface PrLiftForecast {
  lift: 'squat' | 'bench' | 'deadlift';
  label: string;
  verdict: PrVerdict;
  /** Best logged single — the number a true PR has to beat. */
  record: number | null;
  /** What the current block's sets project a top single at. */
  projectedTop: number | null;
  marginPct: number | null;
  /** The cheaper record: a triple that would also stand. */
  triple: { record: number | null; projected: number | null } | null;
  confidence: 'high' | 'medium' | 'low';
  drivers: PrDriver[];
  headline: string;
  detail: string;
  /** ISO date a deferred attempt lands on (taper windows only). */
  attemptWindow: string | null;
  /** Whether a single or triple is actually programmed — only those can set a record. */
  attemptScheduled: boolean;
  sessionsInBlock: number;
}

export interface PrForecast {
  lifts: PrLiftForecast[];
  /** The lift closest to a record — what the single-card UI shows. */
  best: PrLiftForecast | null;
  /** Set when the feature is deliberately silent (hypertrophy athletes never max). */
  suppressed: 'hypertrophy' | null;
  generatedAt: string;
}

export const insightsApi = {
  /**
   * Cheap, LLM-free readiness gate. Call after the readiness check and before
   * generatePlan: if `requiresAck`, surface `reasons` and let the athlete choose
   * recovery ('accept') or "I feel fine" ('dismiss'), then pass that into generatePlan.
   */
  fatigueCheck: async (): Promise<FatigueStatus> => {
    const { data } = await api.get<{ data: FatigueStatus }>('/ai-coach/fatigue-check');
    return data.data;
  },

  /** "I feel fine, clear it" — dismiss a reactive fatigue alarm. Live until the next logged session. */
  dismissFatigue: async (): Promise<FatigueStatus> => {
    const { data } = await api.post<{ data: FatigueStatus }>('/ai-coach/fatigue-dismiss');
    return data.data;
  },

  /** Undo a dismissal — opt back into recovery. */
  resumeFatigue: async (): Promise<FatigueStatus> => {
    const { data } = await api.post<{ data: FatigueStatus }>('/ai-coach/fatigue-resume');
    return data.data;
  },

  /**
   * "Is a PR on?" — deterministic, LLM-free and unmetered, so it can be called on
   * every screen entry. Read-only: nothing here changes a prescribed load.
   */
  prForecast: async (): Promise<PrForecast> => {
    const { data } = await api.get<{ data: PrForecast }>('/ai-coach/pr-forecast');
    return data.data;
  },

  /**
   * Weekly effective sets per muscle vs the productive range. Free, LLM-free and
   * read-only — a view of the athlete's own logged work, nothing here moves a load.
   */
  muscleVolume: async (): Promise<MuscleVolumeSummary> => {
    const { data } = await api.get<{ data: MuscleVolumeSummary }>('/ai-coach/muscle-volume');
    return data.data;
  },

  /** Per-movement technique state from the athlete's own form checks. Free, LLM-free. */
  technique: async (): Promise<{ lifts: TechniqueLift[] }> => {
    const { data } = await api.get<{ data: { lifts: TechniqueLift[] } }>('/ai-coach/technique');
    return data.data;
  },

  /** Waive a technique flag ("give me my weight back"), or restore one already waived. */
  setTechniqueFlag: async (liftKey: string, dismissed: boolean): Promise<{ lifts: TechniqueLift[] }> => {
    const { data } = await api.post<{ data: { lifts: TechniqueLift[] } }>(
      '/ai-coach/technique/flag', { liftKey, dismissed },
    );
    return data.data;
  },
};
