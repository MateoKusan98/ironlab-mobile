import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FitnessGoal } from '@shared';
import { useAuthStore } from '../../../stores/auth.store';
import { usersService } from '../../../services/users.service';
import { nutritionService } from '../../../services/nutrition.service';
import { NutritionTargets, toggleAllergy } from './nutritionOptions';

export const NUTRITION_STEPS = ['Intro', 'Preferences', 'Allergies', 'Snacking', 'Goal', 'Training', 'Calories'] as const;
export type NutritionStep = (typeof NUTRITION_STEPS)[number];

const DEFAULT_SNACKING_INDEX = 2; // "Three times" — the middle of SNACK_FREQUENCY_KEYS
const DEFAULT_TRAINING_DAYS = 3;
const DEFAULT_CALORIES = 2000;

export function useNutritionSetup(onComplete: () => void) {
  const { t } = useTranslation();
  const setUser = useAuthStore((s) => s.setUser);
  const [step, setStep] = useState(0);
  const [dietaryPreference, setDietaryPreference] = useState('None');
  const [allergies, setAllergies] = useState<string[]>([]);
  const [snackingFrequency, setSnackingFrequency] = useState(DEFAULT_SNACKING_INDEX);
  const [goal, setGoal] = useState<FitnessGoal>(FitnessGoal.MAINGAIN);
  const [trainingDaysPerWeek, setTrainingDaysPerWeek] = useState(DEFAULT_TRAINING_DAYS);
  const [dailyCalorieTarget, setDailyCalorieTarget] = useState(DEFAULT_CALORIES);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [targets, setTargets] = useState<NutritionTargets | null>(null);
  const [isFetchingTdee, setIsFetchingTdee] = useState(false);

  // Prefill training frequency from any existing AI-coach data so a user who
  // already set it (e.g. in AI Coach setup) confirms rather than silently resets it.
  useEffect(() => {
    nutritionService
      .getTDEE()
      .then((r) => {
        const existing = r?.breakdown?.trainingDaysPerWeek;
        if (typeof existing === 'number') setTrainingDaysPerWeek(existing);
      })
      .catch(() => {});
  }, []);

  const finish = async () => {
    setIsSubmitting(true);
    try {
      // Compute + persist calories and macros from the chosen goal and the (possibly
      // hand-tuned) calorie figure, then save the dietary preferences and mark setup done.
      await nutritionService.computeTargets({ goal, trainingDaysPerWeek, calorieOverride: dailyCalorieTarget });
      const updatedUser = await usersService.updateProfile({
        dietaryPreference,
        allergies,
        snackingFrequency,
        isNutritionSetupComplete: true,
      });
      await setUser(updatedUser);
      onComplete();
    } catch {
      Alert.alert(t('common.error'), t('nutritionSetup.saveError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (step < NUTRITION_STEPS.length - 1) setStep(step + 1);
    else finish();
  };

  const calculateTargets = async () => {
    setIsFetchingTdee(true);
    try {
      const result = await nutritionService.computeTargets({ goal, trainingDaysPerWeek });
      setTargets(result);
      setDailyCalorieTarget(result.calories);
    } catch {
      Alert.alert(t('common.error'), t('nutritionSetup.calcError'));
    } finally {
      setIsFetchingTdee(false);
    }
  };

  return {
    currentStep: NUTRITION_STEPS[step],
    progress: (step + 1) / NUTRITION_STEPS.length,
    nextStep,
    dietaryPreference, setDietaryPreference,
    allergies, toggleAllergy: (id: string) => setAllergies(toggleAllergy(allergies, id)),
    snackingFrequency, setSnackingFrequency,
    goal, setGoal,
    trainingDaysPerWeek, setTrainingDaysPerWeek,
    dailyCalorieTarget, setDailyCalorieTarget,
    targets, clearTargets: () => setTargets(null),
    isFetchingTdee, calculateTargets,
    isSubmitting,
  };
}

export type NutritionSetup = ReturnType<typeof useNutritionSetup>;
