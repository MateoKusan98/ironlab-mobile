import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Lightning } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { StepShell } from './StepShell';
import { Stepper } from './Stepper';
import { ACTIVITY_LABEL_KEYS, Macros, NutritionTargets, previewMacros } from './nutritionOptions';
import type { NutritionSetup } from './useNutritionSetup';
import { styles } from './nutritionSetup.styles';

// Below ~1000 kcal is a crash diet, not a cut; the stepper will not go there.
const MIN_DAILY_CALORIES = 1000;
const CALORIE_STEP = 50;

const MacroPreview: React.FC<{ macros: Macros }> = ({ macros }) => (
  <View style={styles.macroPreviewRow}>
    <View style={styles.macroPreviewItem}>
      <Text style={[styles.macroPreviewValue, { color: palette.brand[500] }]}>{macros.protein}g</Text>
      <Text style={styles.macroPreviewLabel}>P</Text>
    </View>
    <View style={styles.macroPreviewItem}>
      <Text style={[styles.macroPreviewValue, { color: palette.warning[500] }]}>{macros.carbs}g</Text>
      <Text style={styles.macroPreviewLabel}>C</Text>
    </View>
    <View style={styles.macroPreviewItem}>
      <Text style={[styles.macroPreviewValue, { color: palette.info[500] }]}>{macros.fat}g</Text>
      <Text style={styles.macroPreviewLabel}>F</Text>
    </View>
  </View>
);

const CalorieStepper: React.FC<{ calories: number; onChange: (kcal: number) => void }> = ({ calories, onChange }) => {
  const { t } = useTranslation();
  return (
    <Stepper
      value={calories.toLocaleString()}
      onDecrease={() => onChange(Math.max(MIN_DAILY_CALORIES, calories - CALORIE_STEP))}
      onIncrease={() => onChange(calories + CALORIE_STEP)}
      decreaseLabel={t('a11y.decreaseTarget', { defaultValue: 'Decrease target' })}
      increaseLabel={t('a11y.increaseTarget', { defaultValue: 'Increase target' })}
    />
  );
};

const ComputedTdeeCard: React.FC<{ targets: NutritionTargets; onEnterManually: () => void }> = ({ targets, onEnterManually }) => {
  const { t } = useTranslation();
  const activityKey = ACTIVITY_LABEL_KEYS[targets.activityLevel];
  return (
    <View style={styles.tdeeCard}>
      <Text style={styles.tdeeLabel}>{t('nutritionSetup.estimatedTdee')}</Text>
      <Text style={styles.tdeeValue}>{t('nutritionSetup.perDay', { value: targets.tdee.toLocaleString() })}</Text>
      <Text style={styles.tdeeSub}>{t('nutritionSetup.bmrLabel', { value: targets.bmr.toLocaleString() })}</Text>
      <Text style={styles.tdeeSub}>{activityKey ? t(activityKey) : targets.activityLevel}</Text>
      <TouchableOpacity accessibilityRole="button" onPress={onEnterManually} style={styles.tdeeRecalcBtn}>
        <Text style={styles.tdeeRecalcText}>{t('nutritionSetup.enterManually')}</Text>
      </TouchableOpacity>
    </View>
  );
};

/** Either "calculate it for me" + a manual figure, or the computed TDEE + a fine-tune. */
export const CaloriesStep: React.FC<{ setup: NutritionSetup }> = ({ setup }) => {
  const { t } = useTranslation();
  const { targets, dailyCalorieTarget, setDailyCalorieTarget } = setup;
  const macros = previewMacros(dailyCalorieTarget, targets);

  return (
    <StepShell
      title={t('nutritionSetup.dailyCalories')}
      onContinue={setup.nextStep}
      continueLabel={setup.isSubmitting ? t('nutritionSetup.saving') : undefined}
      continueDisabled={setup.isSubmitting}
    >
      {!targets ? (
        <View style={styles.caloriesInputContainer}>
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.calculateBtn}
            onPress={setup.calculateTargets}
            disabled={setup.isFetchingTdee}
          >
            {setup.isFetchingTdee ? (
              <ActivityIndicator color={palette.black} />
            ) : (
              <>
                <InlineIcon icon={Lightning} weight="fill" style={styles.calculateBtnIcon} />
                <Text style={styles.calculateBtnText}>{t('nutritionSetup.calculateForMe')}</Text>
              </>
            )}
          </TouchableOpacity>
          <Text style={styles.orText}>{t('nutritionSetup.orSetManually')}</Text>
          <Text style={styles.caloriesUnit}>{t('nutritionSetup.dailyIntake')}</Text>
          <CalorieStepper calories={dailyCalorieTarget} onChange={setDailyCalorieTarget} />
          <MacroPreview macros={macros} />
        </View>
      ) : (
        <View style={styles.caloriesInputContainer}>
          <ComputedTdeeCard targets={targets} onEnterManually={setup.clearTargets} />
          <Text style={styles.caloriesUnit}>{t('nutritionSetup.fineTune')}</Text>
          <CalorieStepper calories={dailyCalorieTarget} onChange={setDailyCalorieTarget} />
          <Text style={styles.macroPreviewTitle}>{t('nutritionSetup.macroTargets')}</Text>
          <MacroPreview macros={macros} />
          <Text style={styles.adaptNote}>{t('nutritionSetup.adaptNote')}</Text>
        </View>
      )}
    </StepShell>
  );
};
