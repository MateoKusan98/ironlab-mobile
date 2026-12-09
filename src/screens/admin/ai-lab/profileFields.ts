import { FormValues } from '@shared';

// Lets an admin fix bad onboarding input. Fields mirror the backend's editable
// projection (CLIENT_PROFILE_FIELDS); the context message sent to GPT is
// recomputed from these on the next plan generation.

export type FieldType = 'text' | 'multiline' | 'number' | 'bool' | 'enum' | 'csv' | 'days';
export interface FieldSpec { key: string; label: string; type: FieldType; group: string; options?: string[]; hint?: string }

export const PROFILE_FIELDS: FieldSpec[] = [
  // Goal
  { key: 'primaryGoal', label: 'Primary goal', type: 'text', group: 'Goal' },
  { key: 'specificGoal', label: 'Specific goal', type: 'multiline', group: 'Goal' },
  { key: 'timeline', label: 'Timeline', type: 'text', group: 'Goal' },
  { key: 'priorityHierarchy', label: 'Priority hierarchy', type: 'multiline', group: 'Goal' },
  { key: 'successMetrics', label: 'Success metrics', type: 'multiline', group: 'Goal' },
  // Training history
  { key: 'yearsTraining', label: 'Years training', type: 'number', group: 'Training History' },
  { key: 'experienceLevel', label: 'Experience level', type: 'enum', group: 'Training History', options: ['novice', 'beginner', 'intermediate', 'advanced'] },
  { key: 'bestSystems', label: 'Best systems', type: 'csv', group: 'Training History', hint: 'comma-separated' },
  { key: 'failedSystems', label: 'Failed systems', type: 'csv', group: 'Training History', hint: 'comma-separated' },
  { key: 'adaptationSpeed', label: 'Adaptation speed', type: 'text', group: 'Training History' },
  // Strength
  { key: 'squatMax', label: 'Squat 1RM (kg)', type: 'number', group: 'Strength' },
  { key: 'benchMax', label: 'Bench 1RM (kg)', type: 'number', group: 'Strength' },
  { key: 'deadliftMax', label: 'Deadlift 1RM (kg)', type: 'number', group: 'Strength' },
  { key: 'squatERM', label: 'Squat eRM (kg)', type: 'number', group: 'Strength' },
  { key: 'benchERM', label: 'Bench eRM (kg)', type: 'number', group: 'Strength' },
  { key: 'deadliftERM', label: 'Deadlift eRM (kg)', type: 'number', group: 'Strength' },
  { key: 'prTrend', label: 'PR trend', type: 'multiline', group: 'Strength' },
  // Technical
  { key: 'squatWeakPoint', label: 'Squat weak point', type: 'text', group: 'Technical' },
  { key: 'benchWeakPoint', label: 'Bench weak point', type: 'text', group: 'Technical' },
  { key: 'deadliftWeakPoint', label: 'Deadlift weak point', type: 'text', group: 'Technical' },
  { key: 'mobilityLimitations', label: 'Mobility limitations', type: 'csv', group: 'Technical', hint: 'comma-separated' },
  { key: 'preferredSquatStance', label: 'Preferred squat stance', type: 'text', group: 'Technical' },
  // Recovery
  { key: 'avgSleepHours', label: 'Avg sleep hours', type: 'number', group: 'Recovery' },
  { key: 'sleepQuality', label: 'Sleep quality', type: 'text', group: 'Recovery' },
  { key: 'jobStressLevel', label: 'Job stress (1–5)', type: 'number', group: 'Recovery' },
  { key: 'physicalLabor', label: 'Physical labor job', type: 'bool', group: 'Recovery' },
  { key: 'weeklyCardioSessions', label: 'Weekly cardio sessions', type: 'number', group: 'Recovery' },
  { key: 'otherSports', label: 'Other sports', type: 'csv', group: 'Recovery', hint: 'comma-separated' },
  { key: 'otherSportsFrequency', label: 'Other sports frequency', type: 'text', group: 'Recovery' },
  { key: 'injuryHistory', label: 'Injury history', type: 'multiline', group: 'Recovery' },
  { key: 'recoverySpeed', label: 'Recovery speed', type: 'text', group: 'Recovery' },
  // Constraints
  { key: 'trainingDaysPerWeek', label: 'Training days / week', type: 'number', group: 'Constraints' },
  { key: 'trainingDays', label: 'Training days', type: 'days', group: 'Constraints' },
  { key: 'sessionDurationMinutes', label: 'Session duration (min)', type: 'number', group: 'Constraints' },
  { key: 'equipmentAccess', label: 'Equipment access', type: 'multiline', group: 'Constraints' },
  // Exercise response
  { key: 'responseType', label: 'Response type', type: 'multiline', group: 'Exercise Response' },
  { key: 'deadliftRecoveryCost', label: 'Deadlift recovery cost', type: 'text', group: 'Exercise Response' },
  { key: 'painfulExercises', label: 'Painful exercises', type: 'multiline', group: 'Exercise Response' },
  { key: 'preferredExercises', label: 'Preferred exercises', type: 'multiline', group: 'Exercise Response' },
  // Nutrition
  { key: 'currentPhase', label: 'Current phase', type: 'text', group: 'Nutrition' },
  { key: 'dailyProteinTarget', label: 'Daily protein (g)', type: 'number', group: 'Nutrition' },
  { key: 'weightClassTarget', label: 'Weight class target', type: 'text', group: 'Nutrition' },
  { key: 'nutritionTrackingEnabled', label: 'Nutrition tracking enabled', type: 'bool', group: 'Nutrition' },
  // Psychology
  { key: 'prefersStructure', label: 'Prefers structure', type: 'bool', group: 'Psychology' },
  { key: 'missedLiftResponse', label: 'Missed-lift response', type: 'multiline', group: 'Psychology' },
  { key: 'overshootsEffort', label: 'Overshoots effort', type: 'bool', group: 'Psychology' },
  { key: 'motivationConsistency', label: 'Motivation consistency', type: 'multiline', group: 'Psychology' },
  // Tracking
  { key: 'trackingHabits', label: 'Tracking habits', type: 'csv', group: 'Tracking', hint: 'comma-separated' },
  { key: 'historicalWorkoutData', label: 'Historical workout data', type: 'multiline', group: 'Tracking' },
  // Big 3 frequency
  { key: 'squatFrequencyPerWeek', label: 'Squat freq / week', type: 'number', group: 'Big 3 Frequency' },
  { key: 'benchFrequencyPerWeek', label: 'Bench freq / week', type: 'number', group: 'Big 3 Frequency' },
  { key: 'deadliftFrequencyPerWeek', label: 'Deadlift freq / week', type: 'number', group: 'Big 3 Frequency' },
  // Periodization
  { key: 'preferredPeakingStyle', label: 'Preferred peaking style', type: 'text', group: 'Periodization' },
  { key: 'meetExperience', label: 'Meet experience', type: 'number', group: 'Periodization' },
  { key: 'deloadResponse', label: 'Deload response', type: 'multiline', group: 'Periodization' },
  { key: 'taperSensitivity', label: 'Taper sensitivity', type: 'text', group: 'Periodization' },
  // Philosophy
  { key: 'trainingFocus', label: 'Training focus', type: 'enum', group: 'Philosophy', options: ['hypertrophy', 'powerbuilding', 'strength'] },
  { key: 'preferredIntensity', label: 'Preferred intensity (1–5)', type: 'number', group: 'Philosophy' },
];

export function profileToForm(profile: FormValues | null): FormValues {
  const form: FormValues = {};
  for (const f of PROFILE_FIELDS) {
    const raw = profile?.[f.key];
    if (f.type === 'bool') form[f.key] = raw === true || raw === 1 || raw === '1';
    else if (f.type === 'csv' || f.type === 'days') form[f.key] = Array.isArray(raw) ? raw : [];
    else form[f.key] = raw == null ? '' : String(raw);
  }
  return form;
}

export function formToPayload(form: FormValues): FormValues {
  const payload: FormValues = {};
  for (const f of PROFILE_FIELDS) {
    const v = form[f.key];
    if (f.type === 'bool') {
      payload[f.key] = !!v;
    } else if (f.type === 'number') {
      if (typeof v === 'string' && v.trim() !== '') {
        const n = Number(v);
        if (!Number.isNaN(n)) payload[f.key] = n;
      }
    } else if (f.type === 'csv' || f.type === 'days') {
      if (Array.isArray(v) && v.length) payload[f.key] = v;
    } else {
      if (typeof v === 'string' && v.trim() !== '') payload[f.key] = v;
    }
  }
  return payload;
}

/** Fields grouped for rendering, preserving declaration order. */
export function groupProfileFields(): { name: string; fields: FieldSpec[] }[] {
  const groups: { name: string; fields: FieldSpec[] }[] = [];
  for (const f of PROFILE_FIELDS) {
    let g = groups.find((x) => x.name === f.group);
    if (!g) { g = { name: f.group, fields: [] }; groups.push(g); }
    g.fields.push(f);
  }
  return groups;
}
