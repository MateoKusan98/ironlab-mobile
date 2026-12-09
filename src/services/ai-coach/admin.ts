import { api } from '../api';
import type { FormValues } from '@shared';
import { PLAN_GEN_TIMEOUT_MS } from './timeouts';
import type { PrForecast } from './insights';
import type { NextSession } from './plan';

/** Admin AI Lab: inspect and force any user's coach state. Admin-only endpoints. */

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
