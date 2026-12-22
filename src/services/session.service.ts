import { api } from './api';
import { SessionDebrief } from './ai-coach.service';

import { RepPR } from '@shared';

/** A light set's coarse rating (screens/session/quickRpe.ts); mirrors the backend's set_logs.effortFeel. */
export type EffortFeel = 'easy' | 'planned';
export interface PRResult {
  type: string;
  label: string;
  value: number;
  previous: number | null;
  // 'pr' = a new heaviest single; 'mini' = a new heaviest weight at 2–12 reps.
  tier: 'pr' | 'mini';
  e1rm?: number;
  prevE1rm?: number | null;
}

export interface SessionSet {
  id: string;
  sessionId: string;
  exerciseName: string;
  exerciseOrder: number;
  setNumber: number;
  targetReps: number | null;
  targetWeight: number | null;
  targetRpe: number | null;
  repsCompleted: number | null;
  weightUsed: number | null;
  rpe: number | null;
  effortFeel?: EffortFeel | null;
  isCompleted: boolean;
  isPR: boolean;
  techniqueNotes: string | null;
  techniqueRating: number | null;
  substitutedFor?: string | null;
  /** The phone's id for the set (offline queue); null on sets from older app versions. */
  clientSetId?: string | null;
  loggedAt: string;
  prs?: PRResult[];
}

export interface WorkoutSession {
  id: string;
  clientId: string;
  status: 'in_progress' | 'completed';
  date: string;
  startedAt: string;
  completedAt: string | null;
  bodyweight: number | null;
  sleepHours: number | null;
  energyLevel: number | null;
  mood: string | null;
  notes: string | null;
  durationMinutes: number | null;
  sessionType: 'strength' | 'cardio';
  cardioType: string | null;
  cardioCaloriesBurned: number | null;
  cardioDistanceKm: number | null;
  cardioAvgHeartRate: number | null;
  /**
   * The coach's post-workout debrief, attached by the AI pipeline after the session
   * was completed. Null on sessions logged before the debrief existed, on cardio,
   * and whenever the generation failed.
   */
  coachDebrief: SessionDebrief | null;
  sets: SessionSet[];
}

export interface LogCardioInput {
  date: string;
  cardioType: string;
  durationMinutes: number;
  cardioCaloriesBurned?: number;
  cardioDistanceKm?: number;
  cardioAvgHeartRate?: number;
  cardioSpeedKmh?: number;
  cardioInclinePercent?: number;
  notes?: string;
}

export interface CreateSessionInput {
  date: string;
  bodyweight?: number;
  sleepHours?: number;
  energyLevel?: number;
  mood?: string;
}

export interface AddSetInput {
  exerciseName: string;
  exerciseOrder: number;
  setNumber: number;
  targetReps?: number;
  targetWeight?: number;
  targetRpe?: number;
  repsCompleted?: number;
  weightUsed?: number;
  rpe?: number;
  /** A light set's coarse rating; the server derives `rpe` from the target. */
  effortFeel?: EffortFeel;
  isCompleted?: boolean;
  techniqueNotes?: string;
  techniqueRating?: number;
  /** The prescribed movement this set was swapped in for, when the athlete substituted it. */
  substitutedFor?: string;
  /** Makes the save idempotent — see setSync.ts. */
  clientSetId?: string;
  /** ISO time the set was done, for a set that syncs late. */
  performedAt?: string;
}

export interface ExerciseSummary {
  name: string;
  bestWeight: number;
  bestReps: number;
  previousBestWeight: number | null;
  previousDate: string | null;
  deltaKg: number | null;
  isPR: boolean;
  order: number;
}

export interface TodaySummary {
  date: string;
  strength: {
    sessionCount: number;
    totalVolumeKg: number;
    totalSets: number;
    durationMinutes: number | null;
    prsCount: number;
    mood: string | null;
    energyLevel: number | null;
    exercises: ExerciseSummary[];
  } | null;
  cardio: {
    cardioType: string;
    durationMinutes: number | null;
    distanceKm: number | null;
    caloriesBurned: number | null;
    avgHeartRate: number | null;
  }[];
}

export interface MainLiftData {
  est1RM: number;              // classic Epley on your best logged comp set
  coach1RM: number | null;     // the AI coach's RPE-aware / true-max estimate
  weight: number | null;
  reps: number | null;
  achievedAt: string | null;
}

export interface MuscleGroup {
  name: string;
  volumeKg: number;
  sets: number;
  percentage: number;
}

export interface TopExercise {
  name: string;
  totalSets: number;
  totalVolume: number;
  bestWeight: number;
  best1RM: number;
  muscleGroup: string;
}

export interface ExerciseProgression {
  name: string;
  points: { date: string; estimated1RM: number }[];
}

export interface WeeklyVolume {
  label: string;
  volumeKg: number;
  sessions: number;
}

export interface MuscleLandmark {
  name: string;
  weeklySets: number;
  mev: number;
  mav: number;
  mrv: number;
  status: 'under' | 'optimal' | 'high' | 'overreaching';
}

export interface PRTimelineEntry {
  exerciseName: string;
  muscleGroup: string;
  weight: number;
  reps: number;
  e1rm: number;
  date: string;
  tier: 'pr' | 'mini';
}

export interface RepMaxRecord {
  exerciseName: string;
  muscleGroup: string;
  maxes: { reps: number; weight: number; e1rm: number }[];
}

export interface StrengthLift {
  e1RM: number;
  ratio: number;
  level: string;
  nextLevel: string | null;
  progressToNext: number;
}

export interface StrengthStandards {
  available: boolean;
  bodyweightKg: number | null;
  gender: 'male' | 'female';
  lifts: { squat?: StrengthLift | null; benchPress?: StrengthLift | null; deadlift?: StrengthLift | null };
  total: number | null;
  totalRatio?: number;
  dots: number | null;
}

export interface BodyCompositionPoint {
  date: string;
  bodyFatPercentage: number | null;
  muscleMassKg: number | null;
  leanMassKg: number | null;
  visceralFatLevel: number | null;
}

export interface MilestoneLadder {
  value: number;
  achievedCount: number;
  next: number | null;
}

export interface AthleteStats {
  overview: {
    totalSessions: number;
    totalVolumeKg: number;
    totalReps: number;
    totalSets: number;
    currentWeekStreak: number;
    longestWeekStreak: number;
    prsThisMonth: number;
    truePrsThisMonth: number;
    miniPrsThisMonth: number;
    avgSessionDurationMinutes: number | null;
    firstSessionDate: string | null;
    sessionsLast30Days: number;
    sessionsLast7Days: number;
  };
  mainLifts: {
    squat: MainLiftData | null;
    benchPress: MainLiftData | null;
    deadlift: MainLiftData | null;
  };
  weeklyVolume: WeeklyVolume[];
  muscleGroups: MuscleGroup[];
  muscleLandmarks: MuscleLandmark[];
  topExercises: TopExercise[];
  exerciseProgression: ExerciseProgression[];
  records: {
    truePrCount: number;
    miniPrCount: number;
    recentPRs: PRTimelineEntry[];
    repMaxRecords: RepMaxRecord[];
  };
  consistency: {
    heatmap: { date: string; sessions: number; volumeKg: number }[];
    longestWeekStreak: number;
    totalTrainingDays: number;
    dayOfWeekCounts: number[];
    avgSessionsPerWeek: number;
  };
  intensity: {
    avgRpe: number | null;
    trend: { label: string; avgRpe: number | null; avgIntensityPct: number | null }[];
  };
  density: {
    avgRestSeconds: number | null;
    avgDensityKgPerMin: number | null;
    avgSetsPerSession: number;
  };
  strengthStandards: StrengthStandards;
  bodyComposition: {
    series: BodyCompositionPoint[];
    first: BodyCompositionPoint | null;
    latest: BodyCompositionPoint | null;
  };
  cardio: {
    totalSessions: number;
    totalMinutes: number;
    totalDistanceKm: number;
    totalCalories: number;
    avgHeartRate: number | null;
    recent: { date: string; type: string | null; minutes: number | null; distanceKm: number | null; calories: number | null; avgHeartRate: number | null }[];
  };
  milestones: {
    volume: MilestoneLadder;
    sessions: MilestoneLadder;
    reps: MilestoneLadder;
    sets: MilestoneLadder;
    prs: MilestoneLadder;
  };
  wellbeing: {
    avgEnergyLevel: number | null;
    avgSleepHours: number | null;
    moodDistribution: Record<string, number>;
    sessionsLast30Days: number;
    sessionsLast7Days: number;
  };
  bodyweight: { date: string; weight: number }[];
}

/** One set from the last time a movement was trained (POST /sessions/last-performance). */
export interface LastPerformanceSet {
  reps: number;
  weight: number | null;
  rpe: number | null;
}

/** What the athlete did the most recent time they trained a movement. Display only. */
export interface LastPerformance {
  completedAt: string;
  sets: LastPerformanceSet[];
  /** The athlete's own note on the movement from that same session. Absent when none. */
  note?: string;
}

/** One session of one movement (GET /sessions/exercise-history). All weights kg. */
export interface ExerciseHistorySession {
  sessionId: string;
  completedAt: string;
  sets: LastPerformanceSet[];
  /** Heaviest set of the day; null for a bodyweight-only day. */
  topSet: LastPerformanceSet | null;
  /** Stats-only Epley e1RM of the day's best set (≤12 reps); null when none qualifies. */
  e1rm: number | null;
  /** The athlete's note on the movement that day. Absent when none. */
  note?: string;
}

/**
 * The load engine's RPE chart (GET /sessions/rpe-chart), for the RPE calculator.
 * `pctByReps[reps - 1][column]` is % of 1RM; `rpe` holds the column headers.
 */
export interface RpeChart {
  rpe: number[];
  pctByReps: number[][];
  /** Below this RPE a set's implied max is an extrapolation. */
  nearFailureRpe: number;
  /** Past this many reps a set's implied max is an extrapolation. */
  nearFailureMaxReps: number;
}

/** The heaviest weight actually lifted for a rep count. */
export interface RepBest {
  reps: number;
  weight: number;
  completedAt: string;
}

export interface ExerciseHistory {
  /** Newest first. */
  sessions: ExerciseHistorySession[];
  repBests: RepBest[];
}

/** 'json' is the whole log; the rest name one CSV table. */
export type TrainingExportKind = 'json' | 'sets' | 'sessions' | 'maxes';

export interface TrainingExportFile {
  filename: string;
  body: string;
}

/** `attachment; filename="ironlab-sets-2026-10-20.csv"` → the filename; null when absent. */
export function filenameFromDisposition(header: unknown): string | null {
  if (typeof header !== 'string') return null;
  const match = /filename="([^"/\\]+)"/.exec(header);
  return match ? match[1] : null;
}

export const sessionService = {
  /** Every logged session of one movement, matched the way "last time" matches it. */
  getExerciseHistory: async (name: string): Promise<ExerciseHistory> => {
    const { data } = await api.get<{ data: ExerciseHistory }>('/sessions/exercise-history', { params: { name } });
    return data.data;
  },

  /**
   * The training log as a file (GET /sessions/export): JSON with everything, or one CSV
   * table. Fetched as raw text so the JSON is written byte-for-byte, not re-serialised.
   * The filename comes from the server, which dates it on the app's calendar.
   */
  downloadTrainingExport: async (kind: TrainingExportKind): Promise<TrainingExportFile> => {
    const params = kind === 'json' ? { format: 'json' } : { format: 'csv', table: kind };
    const res = await api.get<string>('/sessions/export', { params, responseType: 'text', transformResponse: (body) => body });
    return { body: res.data, filename: filenameFromDisposition(res.headers['content-disposition']) ?? `ironlab-${kind}.${kind === 'json' ? 'json' : 'csv'}` };
  },

  getRpeChart: async (): Promise<RpeChart> => {
    const { data } = await api.get<{ data: RpeChart }>('/sessions/rpe-chart');
    return data.data;
  },

  /** "Last time" per movement, keyed by the names sent. Movements never logged are absent. */
  getLastPerformance: async (names: string[]): Promise<Record<string, LastPerformance>> => {
    const { data } = await api.post<{ data: Record<string, LastPerformance> }>('/sessions/last-performance', { names });
    return data.data;
  },

  createSession: async (input: CreateSessionInput): Promise<WorkoutSession> => {
    const { data } = await api.post<{ data: WorkoutSession }>('/sessions', input);
    return data.data;
  },

  getLastReadiness: async (): Promise<{ lastBodyweight: number | null; avgSleepHours: number | null }> => {
    const { data } = await api.get<{ data: { lastBodyweight: number | null; avgSleepHours: number | null } }>('/sessions/last-readiness');
    return data.data;
  },

  getSessions: async (limit = 20): Promise<WorkoutSession[]> => {
    const { data } = await api.get<{ data: WorkoutSession[] }>(`/sessions?limit=${limit}`);
    return data.data;
  },

  getSession: async (id: string): Promise<WorkoutSession> => {
    const { data } = await api.get<{ data: WorkoutSession }>(`/sessions/${id}`);
    return data.data;
  },

  getActiveSession: async (): Promise<WorkoutSession | null> => {
    const { data } = await api.get<{ data: WorkoutSession | null }>('/sessions/active');
    return data.data;
  },

  addSet: async (sessionId: string, input: AddSetInput): Promise<SessionSet> => {
    const { data } = await api.post<{ data: SessionSet }>(`/sessions/${sessionId}/sets`, input);
    return data.data;
  },

  updateSet: async (setId: string, input: Partial<AddSetInput>): Promise<SessionSet> => {
    const { data } = await api.patch<{ data: SessionSet }>(`/sessions/sets/${setId}`, input);
    return data.data;
  },

  deleteSet: async (setId: string): Promise<void> => {
    await api.delete(`/sessions/sets/${setId}`);
  },

  completeSession: async (
    sessionId: string,
    input: { notes?: string; mood?: string; energyLevel?: number; durationMinutes?: number },
  ): Promise<WorkoutSession & { pointsEarned: number }> => {
    const { data } = await api.patch<{ data: WorkoutSession & { pointsEarned: number } }>(
      `/sessions/${sessionId}/complete`,
      input,
    );
    return data.data;
  },

  getPRs: async (): Promise<{ repPRs: RepPR[] }> => {
    const { data } = await api.get<{ data: { repPRs: RepPR[] } }>('/sessions/prs');
    return data.data;
  },

  cancelSession: async (sessionId: string): Promise<void> => {
    await api.delete(`/sessions/${sessionId}`);
  },

  getStats: async (): Promise<AthleteStats> => {
    const { data } = await api.get<{ data: AthleteStats }>('/sessions/stats');
    return data.data;
  },

  logCardio: async (input: LogCardioInput): Promise<WorkoutSession> => {
    const { data } = await api.post<{ data: WorkoutSession }>('/sessions/cardio', input);
    return data.data;
  },

  getCardioSessions: async (limit = 20): Promise<WorkoutSession[]> => {
    const { data } = await api.get<{ data: WorkoutSession[] }>(`/sessions/cardio?limit=${limit}`);
    return data.data;
  },

  getTodaySummary: async (date: string): Promise<TodaySummary> => {
    const { data } = await api.get<{ data: TodaySummary }>(`/sessions/today-summary?date=${date}`);
    return data.data;
  },
};
