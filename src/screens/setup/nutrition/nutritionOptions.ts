import { FitnessGoal } from '@shared';
import { BowlFood, Bread, Cow, Drop, Egg, Fire, Fish, GearSix, Grains, HandFist, Plant, Scales, Shrimp, X } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';

export type ChoiceOption = { id: string; labelKey: string; icon: Icon };

export const PREFERENCE_OPTIONS: ChoiceOption[] = [
  { id: 'None', labelKey: 'nutritionSetup.prefNone', icon: X },
  { id: 'Pescatarian', labelKey: 'nutritionSetup.prefPescatarian', icon: Fish },
  { id: 'Vegetarian', labelKey: 'nutritionSetup.prefVegetarian', icon: Plant },
  { id: 'Vegan', labelKey: 'nutritionSetup.prefVegan', icon: BowlFood },
  { id: 'Meat', labelKey: 'nutritionSetup.prefMeat', icon: Cow },
  { id: 'Wheat', labelKey: 'nutritionSetup.prefWheat', icon: Grains },
];

/** 'None' is exclusive: picking it clears the rest, picking anything else clears it. */
export const NO_ALLERGIES = 'None';

export const ALLERGY_OPTIONS: ChoiceOption[] = [
  { id: 'Gluten', labelKey: 'nutritionSetup.allergyGluten', icon: Bread },
  { id: 'Wheat', labelKey: 'nutritionSetup.allergyWheat', icon: Grains },
  { id: 'Lactose', labelKey: 'nutritionSetup.allergyLactose', icon: Drop },
  { id: 'Milk', labelKey: 'nutritionSetup.allergyMilk', icon: Drop },
  { id: 'Egg', labelKey: 'nutritionSetup.allergyEgg', icon: Egg },
  { id: 'Shellfish', labelKey: 'nutritionSetup.allergyShellfish', icon: Shrimp },
  { id: 'Other', labelKey: 'nutritionSetup.allergyOther', icon: GearSix },
  { id: NO_ALLERGIES, labelKey: 'nutritionSetup.allergyNone', icon: X },
];

/** Index = snackingFrequency as stored on the user (0 = once a day). */
export const SNACK_FREQUENCY_KEYS = [
  'nutritionSetup.snackOne',
  'nutritionSetup.snackTwo',
  'nutritionSetup.snackThree',
  'nutritionSetup.snackFour',
  'nutritionSetup.snackFive',
];

export const GOAL_OPTIONS: { id: FitnessGoal; labelKey: string; descKey: string; icon: Icon }[] = [
  { id: FitnessGoal.CUT, labelKey: 'nutritionSetup.goalCut', descKey: 'nutritionSetup.goalCutDesc', icon: Fire },
  { id: FitnessGoal.MAINGAIN, labelKey: 'nutritionSetup.goalMaintain', descKey: 'nutritionSetup.goalMaintainDesc', icon: Scales },
  { id: FitnessGoal.BULK, labelKey: 'nutritionSetup.goalBulk', descKey: 'nutritionSetup.goalBulkDesc', icon: HandFist },
];

/** Server activityLevel → label, for the computed-TDEE card. */
export const ACTIVITY_LABEL_KEYS: Record<string, string> = {
  sedentary: 'nutritionSetup.activitySedentary',
  lightly_active: 'nutritionSetup.activityLight',
  moderately_active: 'nutritionSetup.activityModerate',
  very_active: 'nutritionSetup.activityVery',
  extra_active: 'nutritionSetup.activityExtra',
};

/** Client-side hint while the athlete picks training days, matching the server's bands. */
export function activityHintKey(trainingDaysPerWeek: number): string {
  if (trainingDaysPerWeek === 0) return ACTIVITY_LABEL_KEYS.sedentary;
  if (trainingDaysPerWeek <= 2) return ACTIVITY_LABEL_KEYS.lightly_active;
  if (trainingDaysPerWeek <= 4) return ACTIVITY_LABEL_KEYS.moderately_active;
  if (trainingDaysPerWeek <= 6) return ACTIVITY_LABEL_KEYS.very_active;
  return ACTIVITY_LABEL_KEYS.extra_active;
}

export function toggleAllergy(current: string[], id: string): string[] {
  if (id === NO_ALLERGIES) return [NO_ALLERGIES];
  const withoutNone = current.filter((a) => a !== NO_ALLERGIES);
  return withoutNone.includes(id) ? withoutNone.filter((a) => a !== id) : [...withoutNone, id];
}

export type Macros = { protein: number; carbs: number; fat: number };
export type NutritionTargets = Macros & {
  tdee: number;
  bmr: number;
  activityLevel: string;
  calories: number;
};

const KCAL_PER_G_PROTEIN = 4;
const KCAL_PER_G_CARB = 4;
const KCAL_PER_G_FAT = 9;
// Rough preview split only — the server computes the real targets on save. A quarter
// of calories from fat sits mid-range of the usual 20–35% guideline.
const PREVIEW_FAT_SHARE = 0.25;
const PREVIEW_PROTEIN_SHARE = 0.3;

/**
 * Macro preview for the calorie step. Server targets are used verbatim while the
 * calorie figure is still the server's; once the athlete nudges it, protein is held
 * (it is set by body weight, not by calories) and fat/carbs re-split the rest, so the
 * preview tracks the manual edit.
 */
export function previewMacros(calories: number, targets: NutritionTargets | null): Macros {
  if (targets && targets.calories === calories) {
    return { protein: targets.protein, carbs: targets.carbs, fat: targets.fat };
  }
  const fat = Math.round((calories * PREVIEW_FAT_SHARE) / KCAL_PER_G_FAT);
  const protein = targets?.protein ?? Math.round((calories * PREVIEW_PROTEIN_SHARE) / KCAL_PER_G_PROTEIN);
  const carbs = Math.max(0, Math.round((calories - protein * KCAL_PER_G_PROTEIN - fat * KCAL_PER_G_FAT) / KCAL_PER_G_CARB));
  return { protein, carbs, fat };
}
