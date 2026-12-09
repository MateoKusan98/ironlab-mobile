import { api } from '../api';
import type { FormValues } from '@shared';

/**
 * The AI-coach profile — the athlete's own, and a coach's view of their athletes'.
 */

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

export const profileApi = {
  saveProfile: async (profileData: AICoachProfileData): Promise<void> => {
    await api.post('/ai-coach/profile', profileData);
  },

  getProfile: async (): Promise<AICoachProfileData | null> => {
    const { data } = await api.get<{ data: AICoachProfileData | null }>('/ai-coach/profile');
    return data.data;
  },

  getDebugPrompt: async (): Promise<{ systemPrompt: string; userMessage: string; layers: Record<string, string | null> }> => {
    const { data } = await api.get<{ data: { systemPrompt: string; userMessage: string; layers: Record<string, string | null> } }>('/ai-coach/debug-prompt');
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
};
