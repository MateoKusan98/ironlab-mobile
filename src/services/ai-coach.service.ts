import { api } from './api';

import { FormValues } from '@shared';
// LLM session generation runs a reasoning model server-side and routinely takes
// far longer than the api client's default 15s timeout — without this override
// the mobile client aborts with a timeout error while the backend completes and
// saves the plan (the user then sees an error on a session that did generate).
const PLAN_GEN_TIMEOUT_MS = 120000;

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

/**
 * A mid-session load cut. Downward only, by construction — the backend has no branch
 * that raises a weight inside a workout, because one good set is one observation.
 */
export interface SubstituteTarget {
  name: string;
  reps: number;
  rpe: number;
  weight: number | null;
  source: string;
}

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

/**
 * Post-workout debrief. `facts` are deterministic measurements of the session the
 * athlete just finished; `coachNote` is the model's read of them, which lands a few
 * seconds later on the same request that generates the next session.
 *
 * Fact copy is authored server-side, like the PR forecast's reasons — the wording
 * moves in lockstep with the thresholds that produced it, and a translated copy here
 * is how the two drift apart. Only the card's chrome is translated.
 */
export interface DebriefFact {
  key: 'work' | 'compliance' | 'effort' | 'pr' | 'form' | 'margin';
  tone: 'good' | 'neutral' | 'watch';
  label: string;
  text: string;
}

export interface SessionDebrief {
  sessionId: string;
  facts: DebriefFact[];
  /** Null while the coach's read is still being written, and if it never arrives. */
  coachNote: string | null;
  generatedAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface CoachPreferences {
  timeSlot: 'morning' | 'afternoon' | 'evening';
  duration: number;
  intensity: number;
}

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
  supports: Array<'squat' | 'bench' | 'deadlift'>;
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

export interface CoachNote {
  id: string;
  category: string;
  description: string;
  exerciseName: string | null;
  autoGenerated: boolean;
  createdAt: string;
}

export type PathTier = 'novice' | 'beginner' | 'intermediate' | 'advanced';
export type PathBranchId = 'muscle' | 'powerbuilding' | 'strength';
export type PathNodeState = 'completed' | 'current' | 'available' | 'locked';

export interface PathTierNode {
  tier: PathTier;
  label: string;
  state: PathNodeState;
}

export interface PathBranch {
  id: PathBranchId;
  label: string;
  icon: string;
  isCurrent: boolean;
  tiers: PathTierNode[];
}

export interface PathMilestone {
  id: string;
  label: string;
  description: string;
  icon: string;
  kind: 'consistency' | 'strength';
  achieved: boolean;
  progress: number;
  current: number;
  target: number;
  unit: string;
}

/** GET /ai-coach/strength-v2/block — the whole strength-v2 block, every session computed ahead. */
export type StrengthLift = 'squat' | 'bench' | 'deadlift';
export interface StrengthBlockRow { sets: number; reps: number; weight: number; rpe: number; rpeCeiling: number; pct: number }
export interface StrengthBlockSession {
  date: string;
  week: number;
  label: string;
  past: boolean;
  lightWeek: boolean;
  held: StrengthLift[];
  lifts: { lift: StrengthLift; dayClass: 'L' | 'M' | 'H' | 'T'; benchmark: StrengthBlockRow | null; rows: StrengthBlockRow[] }[];
  variation: { name: string; row: StrengthBlockRow } | null;
  accessories: { name: string; sets: number; reps: number; rpe: number }[];
}
export interface StrengthBlock {
  template: 'prep' | 'competition' | 'transition';
  startDate: string;
  weeks: number;
  trainingMax: Partial<Record<StrengthLift, number>>;
  rosterChosen: boolean;
  today: string;
  nextSessionDate: string;
  sessions: StrengthBlockSession[];
  /** The engine offering to bring the light week forward; null when it is not. */
  lightWeekOffer?: { heldLifts: StrengthLift[] } | null;
}

export interface PathTree {
  currentBranchId: PathBranchId;
  currentTier: PathTier;
  foundation: PathNodeState;
  branches: PathBranch[];
  milestones: PathMilestone[];
  nextMilestones: PathMilestone[];
}

export interface AICoachProfileData {
  primaryGoal?: string;
  specificGoal?: string;
  timeline?: string;
  priorityHierarchy?: string;
  successMetrics?: string;
  yearsTraining?: number;
  experienceLevel?: 'novice' | 'beginner' | 'intermediate' | 'advanced';
  bestSystems?: string[];
  failedSystems?: string[];
  adaptationSpeed?: string;
  squatMax?: number;
  benchMax?: number;
  deadliftMax?: number;
  squatERM?: number;
  benchERM?: number;
  deadliftERM?: number;
  prTrend?: string;
  squatWeakPoint?: string;
  benchWeakPoint?: string;
  deadliftWeakPoint?: string;
  mobilityLimitations?: string[];
  preferredSquatStance?: string;
  avgSleepHours?: number;
  sleepQuality?: string;
  jobStressLevel?: number;
  physicalLabor?: boolean;
  weeklyCardioSessions?: number;
  otherSports?: string[];
  otherSportsFrequency?: string;
  injuryHistory?: string;
  recoverySpeed?: string;
  trainingDaysPerWeek?: number;
  trainingDays?: string[];
  sessionDurationMinutes?: number;
  equipmentAccess?: string;
  minPlateKg?: number; // smallest plate per side (kg): 0.25 | 0.5 | 1 | 1.25 | 2.5
  responseType?: string;
  deadliftRecoveryCost?: string;
  painfulExercises?: string;
  preferredExercises?: string;
  currentPhase?: string;
  dailyProteinTarget?: number;
  weightClassTarget?: string;
  prefersStructure?: boolean;
  missedLiftResponse?: string;
  overshootsEffort?: boolean;
  motivationConsistency?: string;
  trackingHabits?: string[];
  preferredPeakingStyle?: string;
  meetExperience?: number;
  deloadResponse?: string;
  taperSensitivity?: string;
  historicalWorkoutData?: string;
  squatFrequencyPerWeek?: number;
  benchFrequencyPerWeek?: number;
  deadliftFrequencyPerWeek?: number;
  nutritionTrackingEnabled?: boolean;
  trainingFocus?: string; // 'hypertrophy' | 'powerbuilding' | 'strength'
  preferredIntensity?: number; // 1=Easy 2=Light 3=Moderate 4=Hard 5=Max
}

export interface RecoveryWeekStatus {
  // 'taper' is the one mode that is NOT a deload — volume down, intensity held.
  mode: 'recovery' | 'vacation' | 'taper';
  until: string; // YYYY-MM-DD — the day hard training resumes (taper: the peak day)
  resumeWeek: number | null; // phase week that replays on return (null in comp prep)
}

/**
 * What the athlete sends their coach each day, and what comes back.
 *
 * Bodyweight is write-only here on purpose: it is stored in the weight log, not on the
 * check-in, so it goes UP with the submit and comes back DOWN through the nutrition
 * screens that own it. A `bodyweight` on the response would be a second copy waiting
 * to disagree with the first.
 */
/**
 * Whether the athlete's next session is waiting on their coach.
 *
 * `none` means no coach review is in play — every uncoached athlete — and the app must
 * behave exactly as it did before review existed. Anything else means the athlete does
 * NOT generate their own session: the coach's approved one is the session.
 */
export interface ReviewStatus {
  /**
   * Whether this athlete has a coach at all. The ONLY correct test for "are their
   * sessions coach-reviewed" — `state` stays 'none' until a first review exists, so it
   * reads a newly-coached athlete as uncoached, and reads every coach's own account as
   * one too.
   */
  hasCoach: boolean;
  state: 'none' | 'awaiting_review' | 'released';
  /** When an unreviewed session ships anyway. Shown to the athlete as a promise. */
  autoApproveAt: string | null;
  coachNote: string | null;
  targetDate: string | null;
}

export interface CheckInPayload {
  sleepHours?: number;
  sleepQuality?: number;
  energyLevel?: number;
  mood?: string;
  sorenessLevel?: number;
  sorenessAreas?: string[];
  stressLevel?: number;
  note?: string;
  bodyweight?: number;
}

export interface CheckInMeal {
  id: string;
  mealName: string | null;
  mealType: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
}

export interface CheckInView {
  date: string;
  submitted: boolean;
  submittedAt: string | null;
  sleepHours: number | null;
  sleepQuality: number | null;
  energyLevel: number | null;
  mood: string | null;
  sorenessLevel: number | null;
  sorenessAreas: string[] | null;
  stressLevel: number | null;
  note: string | null;
  meals: CheckInMeal[];
  /** Null — not zeroes — when nothing has been logged for the day yet. */
  totals: { calories: number; protein: number; carbs: number; fat: number } | null;
}

/** Mirrors the backend's strength-v2/engine-exit.ts. */
export type StrengthV2Exit =
  | { leavesStrengthV2: false }
  | { leavesStrengthV2: true; reason: 'engine' | 'training_days' | 'focus'; minTrainingDays: number };

export const aiCoachService = {
  chat: async (
    message: string,
    history: ChatMessage[],
    preferences?: CoachPreferences,
  ): Promise<string> => {
    const { data } = await api.post<{ data: { reply: string } }>('/ai-coach/chat', {
      message,
      history,
      preferences,
    });
    return data.data.reply;
  },

  saveProfile: async (profileData: AICoachProfileData): Promise<void> => {
    await api.post('/ai-coach/profile', profileData);
  },

  /** Dry run of a save: would it take the athlete off strength engine v2? Writes nothing. */
  checkStrengthV2Exit: async (profileData: AICoachProfileData): Promise<StrengthV2Exit> => {
    const { data } = await api.post<{ data: StrengthV2Exit }>('/ai-coach/profile/engine-check', profileData);
    return data.data;
  },

  getProfile: async (): Promise<AICoachProfileData | null> => {
    const { data } = await api.get<{ data: AICoachProfileData | null }>('/ai-coach/profile');
    return data.data;
  },

  generatePlan: async (readiness?: { mood?: string; energyLevel?: number; sleepHours?: number }, note?: string, makeUp?: boolean, skipNext?: boolean, fatigueDecision?: 'accept' | 'dismiss'): Promise<string> => {
    const { data } = await api.post<{ data: { plan: string } }>('/ai-coach/generate-plan', { ...readiness ?? {}, ...(note ? { note } : {}), ...(makeUp ? { makeUp: true } : {}), ...(skipNext ? { skipNext: true } : {}), ...(fatigueDecision ? { fatigueDecision } : {}) }, { timeout: PLAN_GEN_TIMEOUT_MS });
    return data.data.plan;
  },

  /**
   * Cheap, LLM-free readiness gate. Call after the readiness check and before
   * generatePlan: if `requiresAck`, surface `reasons` and let the athlete choose
   * recovery ('accept') or "I feel fine" ('dismiss'), then pass that into generatePlan.
   */
  fatigueCheck: async (): Promise<FatigueStatus> => {
    const { data } = await api.get<{ data: FatigueStatus }>('/ai-coach/fatigue-check');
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

  /** Add a free-form "remember this about me" note; backend reformats it into a clean coaching note. */
  addNote: async (text: string): Promise<CoachNote> => {
    const { data } = await api.post<{ data: CoachNote }>('/ai-coach/note', { text });
    return data.data;
  },

  /** The athlete's active coaching notes (self-authored + coach-observed). */
  getNotes: async (): Promise<CoachNote[]> => {
    const { data } = await api.get<{ data: CoachNote[] }>('/ai-coach/notes');
    return data.data;
  },

  deleteNote: async (id: string): Promise<void> => {
    await api.delete(`/ai-coach/note/${id}`);
  },

  /** Fire-and-forget: runs full intelligence analysis then generates next plan */
  postSession: async (sessionId: string): Promise<void> => {
    await api.post(`/ai-coach/post-session/${sessionId}`);
  },

  /**
   * The debrief for a completed session, or null while the post-session pipeline is
   * still building it. Cheap (one row read, no LLM, no quota), which is what makes it
   * safe for the summary screen to poll.
   */
  getSessionDebrief: async (sessionId: string): Promise<SessionDebrief | null> => {
    const { data } = await api.get<{ data: SessionDebrief | null }>(`/ai-coach/session-debrief/${sessionId}`);
    return data.data;
  },

  // `language` is the English name of the target language (e.g. "Bosnian"),
  // matching LANGUAGES[].aiName so the backend can instruct the model directly.
  generateShareCaption: async (
    sessionId: string,
    language: string,
    overrides?: { notes?: string; mood?: string },
  ): Promise<{ hype: string; clean: string; funny: string }> => {
    const { data } = await api.post<{ data: { hype: string; clean: string; funny: string } }>(
      `/ai-coach/share-caption/${sessionId}`,
      { language, ...overrides },
    );
    return data.data;
  },

  getDebugPrompt: async (): Promise<{ systemPrompt: string; userMessage: string; layers: Record<string, string | null> }> => {
    const { data } = await api.get<{ data: { systemPrompt: string; userMessage: string; layers: Record<string, string | null> } }>('/ai-coach/debug-prompt');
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

  getPlan: async (): Promise<{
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
  }> => {
    const { data } = await api.get<{ data: {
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
    } }>('/ai-coach/plan');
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
  triggerRecoveryWeek: async (mode: 'recovery' | 'vacation' | 'taper', days?: number): Promise<{
    until: string;
    resumePhase: string;
    resumeWeek: number | null;
    mode: 'recovery' | 'vacation' | 'taper';
    compCountdownContinues: boolean;
    fatigueWarning: string | null;
  }> => {
    const { data } = await api.post<{ data: { until: string; resumePhase: string; resumeWeek: number | null; mode: 'recovery' | 'vacation' | 'taper'; compCountdownContinues: boolean; fatigueWarning: string | null } }>(
      '/ai-coach/recovery-week',
      { mode, ...(days ? { days } : {}) },
    );
    return data.data;
  },

  cancelRecoveryWeek: async (): Promise<void> => {
    await api.delete('/ai-coach/recovery-week');
  },

  /** null for anyone not on strength engine v2. */
  getStrengthBlock: async (): Promise<StrengthBlock | null> => {
    const { data } = await api.get<{ data: StrengthBlock | null }>('/ai-coach/strength-v2/block');
    return data.data;
  },

  getPathTree: async (): Promise<PathTree> => {
    const { data } = await api.get<{ data: PathTree }>('/ai-coach/path-tree');
    return data.data;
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

  getNutritionAdvice: async (): Promise<{ advice: string; generatedAt: string | null }> => {
    const { data } = await api.get<{ data: { advice: string; generatedAt: string | null } }>('/ai-coach/nutrition-advice');
    return data.data;
  },

  setNutritionTracking: async (enabled: boolean): Promise<void> => {
    await api.post('/ai-coach/profile', { nutritionTrackingEnabled: enabled });
  },

  /** Read an athlete's AI-coach profile as their coach (not as them). */
  coachGetAthleteProfile: async (athleteId: string): Promise<FormValues | null> => {
    const { data } = await api.get<{ data: FormValues | null }>(`/ai-coach/coach/athletes/${athleteId}/profile`);
    return data.data;
  },

  /**
   * Save what the coach knows about an athlete. Runs the same path the athlete's own
   * save does, so it is a head start rather than a lock — they can change any of it.
   */
  coachSaveAthleteProfile: async (athleteId: string, updates: FormValues): Promise<void> => {
    await api.post(`/ai-coach/coach/athletes/${athleteId}/profile`, updates);
  },

  /** Whether the next session is with the coach, released, or not under review. */
  getReviewStatus: async (): Promise<ReviewStatus> => {
    const { data } = await api.get<{ data: ReviewStatus }>('/ai-coach/review-status');
    return data.data;
  },

  /** Today's check-in, submitted or not, with today's meals read live from the food log. */
  getCheckIn: async (): Promise<CheckInView> => {
    const { data } = await api.get<{ data: CheckInView }>('/ai-coach/check-in');
    return data.data;
  },

  /**
   * Files (or revises) today's check-in and returns the day as it now stands.
   *
   * Safe to retry: the server keys one check-in per athlete per local day, so a
   * double-tap revises rather than filing a second day.
   */
  submitCheckIn: async (payload: CheckInPayload): Promise<CheckInView> => {
    const { data } = await api.post<{ data: CheckInView }>('/ai-coach/check-in', payload);
    return data.data;
  },
};

// ── Admin Lab API ──────────────────────────────────────────────────────────

export interface AdminUserEntry {
  id: string;
  email: string;
  name: string;
  role: string;
  hasAIProfile: boolean;
  totalSessions: number;
}

export interface AdminUserState {
  userId: string;
  phase: string | null;
  weekInPhase: number;
  totalWeeks: number;
  phaseStartedAt: string | null;
  extensionWeeks: number;
  cycleSlot: number;
  totalSessions: number;
  testCycleSlotOffset: number;
  fatigueOverride: string | null;
  fatigueReal: string;
  fatigueEvidence: string[];
  /** Exactly what GET /ai-coach/fatigue-check returns for this user — i.e. the level
   *  the athlete is shown on the plan banner + readiness gate, override applied. */
  fatigueAthlete: {
    level: string;
    dismissed: boolean;
    scheduledDeload: boolean;
    requiresAck: boolean;
    reasons: string[];
  };
  /** Exactly what GET /ai-coach/pr-forecast returns for this user. */
  prForecast: PrForecast;
  /** How often past forecasts matched what the bar did. */
  prForecastAccuracy: {
    tested: number;
    correct: number;
    accuracyPct: number | null;
    open: number;
    unattempted: number;
  };
  memoryLength: number;
  memoryArchiveLength: number;
  activeNotesCount: number;
  exerciseIntelCount: number;
  planRateLimitCount: number;
  planRateLimitMax: number;
  trainingDays: string[] | null;
  squatFreq: number | null;
  benchFreq: number | null;
  deadliftFreq: number | null;
  nextSessionJson: NextSession | null;
  planGeneratedAt: string | null;
  /** The strength-v2 block as the coach chat sees it; null off v2. */
  v2Program: string | null;
}

export const adminAiService = {
  getUsers: async (): Promise<AdminUserEntry[]> => {
    const { data } = await api.get<{ data: AdminUserEntry[] }>('/ai-coach/admin/lab/users');
    return data.data;
  },

  getState: async (userId: string): Promise<AdminUserState> => {
    const { data } = await api.get<{ data: AdminUserState }>(`/ai-coach/admin/lab/${userId}/state`);
    return data.data;
  },

  setPhase: async (userId: string, phase: string, weeksIntoPhase: number): Promise<void> => {
    await api.post(`/ai-coach/admin/lab/${userId}/set-phase`, { phase, weeksIntoPhase });
  },

  setCycleSlot: async (userId: string, offset: number): Promise<void> => {
    await api.post(`/ai-coach/admin/lab/${userId}/set-cycle-slot`, { offset });
  },

  setFatigue: async (userId: string, level: string | null): Promise<void> => {
    await api.post(`/ai-coach/admin/lab/${userId}/set-fatigue`, { level });
  },

  resetRateLimit: async (userId: string): Promise<void> => {
    await api.post(`/ai-coach/admin/lab/${userId}/reset-rate-limit`, {});
  },

  forceGeneratePlan: async (userId: string): Promise<string> => {
    const { data } = await api.post<{ data: { plan: string } }>(`/ai-coach/admin/lab/${userId}/force-generate-plan`, {}, { timeout: PLAN_GEN_TIMEOUT_MS });
    return data.data.plan;
  },

  clearMemory: async (userId: string, clearNotes: boolean, clearExerciseIntel: boolean): Promise<void> => {
    await api.post(`/ai-coach/admin/lab/${userId}/clear-memory`, { clearNotes, clearExerciseIntel });
  },
  clearSessions: async (userId: string): Promise<{ deletedSessions: number }> => {
    const { data } = await api.post<{ data: { deletedSessions: number } }>(`/ai-coach/admin/lab/${userId}/clear-sessions`, {});
    return data.data;
  },

  resetProfile: async (userId: string): Promise<{ deletedSessions: number }> => {
    const { data } = await api.post<{ data: { deletedSessions: number } }>(`/ai-coach/admin/lab/${userId}/reset-profile`, {});
    return data.data;
  },

  setErm: async (userId: string, updates: {
    squatERM?: number; benchERM?: number; deadliftERM?: number;
    squatMax?: number; benchMax?: number; deadliftMax?: number;
  }): Promise<void> => {
    await api.post(`/ai-coach/admin/lab/${userId}/set-erm`, updates);
  },

  getDebugPrompt: async (userId: string): Promise<{ systemPrompt: string; userMessage: string; layers: Record<string, string | null> }> => {
    const { data } = await api.get<{ data: { systemPrompt: string; userMessage: string; layers: Record<string, string | null> } }>(`/ai-coach/admin/lab/${userId}/debug-prompt`);
    return data.data;
  },

  // The editable source profile behind the context message. Numeric columns are
  // returned as strings (see backend getProfile projection), arrays/booleans as-is.
  getProfile: async (userId: string): Promise<FormValues | null> => {
    const { data } = await api.get<{ data: FormValues | null }>(`/ai-coach/admin/lab/${userId}/profile`);
    return data.data;
  },

  saveProfile: async (userId: string, updates: FormValues): Promise<void> => {
    await api.post(`/ai-coach/admin/lab/${userId}/profile`, updates);
  },
};
