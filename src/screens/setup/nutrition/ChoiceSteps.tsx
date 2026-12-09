import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FitnessGoal } from '@shared';
import { Info } from 'phosphor-react-native';
import { palette, alpha } from '../../../theme';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { GlassIcon } from '../../../components/ui/GlassIcon';
import { StepShell } from './StepShell';
import { ALLERGY_OPTIONS, GOAL_OPTIONS, NO_ALLERGIES, PREFERENCE_OPTIONS, SNACK_FREQUENCY_KEYS } from './nutritionOptions';
import { styles } from './nutritionSetup.styles';

type ChoiceProps<T> = { value: T; onChange: (value: T) => void; onContinue: () => void };

const Radio: React.FC<{ selected: boolean }> = ({ selected }) => (
  <View style={[styles.radio, selected && styles.radioActive]}>
    {selected && <View style={styles.radioInner} />}
  </View>
);

export const PreferencesStep: React.FC<ChoiceProps<string>> = ({ value, onChange, onContinue }) => {
  const { t } = useTranslation();
  return (
    <StepShell title={t('nutritionSetup.foodPreferences')} onContinue={onContinue}>
      <ScrollView style={styles.optionsList}>
        {PREFERENCE_OPTIONS.map((opt) => (
          <TouchableOpacity
            accessibilityRole="button"
            key={opt.id}
            style={[styles.optionItem, value === opt.id && styles.optionItemActive]}
            onPress={() => onChange(opt.id)}
          >
            <View style={styles.optionLeft}>
              <InlineIcon icon={opt.icon} style={styles.optionIcon} weight="duotone" color={palette.brand[400]} />
              <Text style={styles.optionLabel}>{t(opt.labelKey)}</Text>
            </View>
            <Radio selected={value === opt.id} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </StepShell>
  );
};

type AllergiesProps = { selected: string[]; onToggle: (id: string) => void; onContinue: () => void };

export const AllergiesStep: React.FC<AllergiesProps> = ({ selected, onToggle, onContinue }) => {
  const { t } = useTranslation();
  return (
    <StepShell title={t('nutritionSetup.allergies')} onContinue={onContinue}>
      <View style={styles.chipsContainer}>
        {ALLERGY_OPTIONS.map((opt) => {
          const isSelected = selected.includes(opt.id);
          // A real allergy is flagged in the info colour; "None" stays brand-coloured.
          const isAllergy = opt.id !== NO_ALLERGIES;
          return (
            <TouchableOpacity
              accessibilityRole="button"
              key={opt.id}
              style={[
                styles.chip,
                isSelected && styles.chipActive,
                isSelected && isAllergy && { borderColor: palette.info[500], backgroundColor: alpha(palette.info[500], 0.1) },
              ]}
              onPress={() => onToggle(opt.id)}
            >
              <InlineIcon icon={opt.icon} style={styles.chipIcon} weight="duotone" color={palette.brand[400]} />
              <Text style={[styles.chipLabel, isSelected && { color: isAllergy ? palette.info[400] : palette.brand[500] }]}>
                {t(opt.labelKey)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={styles.infoRow}>
        <InlineIcon icon={Info} style={styles.infoIcon} />
        <Text style={styles.infoText}>{t('nutritionSetup.multipleOptions')}</Text>
      </View>
    </StepShell>
  );
};

export const SnackingStep: React.FC<ChoiceProps<number>> = ({ value, onChange, onContinue }) => {
  const { t } = useTranslation();
  return (
    <StepShell title={t('nutritionSetup.snacking')} onContinue={onContinue}>
      <View style={styles.pickerContainer}>
        {SNACK_FREQUENCY_KEYS.map((freqKey, idx) => {
          const isSelected = value === idx;
          return (
            <TouchableOpacity
              accessibilityRole="button"
              key={freqKey}
              onPress={() => onChange(idx)}
              style={[styles.pickerItem, isSelected && styles.pickerItemActive]}
            >
              <Text style={[styles.pickerText, isSelected && styles.pickerTextActive]}>{t(freqKey)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </StepShell>
  );
};

export const GoalStep: React.FC<ChoiceProps<FitnessGoal>> = ({ value, onChange, onContinue }) => {
  const { t } = useTranslation();
  return (
    <StepShell title={t('nutritionSetup.goalTitle')} onContinue={onContinue}>
      <View style={styles.goalList}>
        {GOAL_OPTIONS.map((opt) => {
          const isSelected = value === opt.id;
          return (
            <TouchableOpacity
              accessibilityRole="button"
              key={opt.id}
              style={[styles.goalItem, isSelected && styles.optionItemActive]}
              onPress={() => onChange(opt.id)}
            >
              <GlassIcon icon={opt.icon} size={44} />
              <View style={styles.goalText}>
                <Text style={styles.optionLabel}>{t(opt.labelKey)}</Text>
                <Text style={styles.goalDesc}>{t(opt.descKey)}</Text>
              </View>
              <Radio selected={isSelected} />
            </TouchableOpacity>
          );
        })}
      </View>
    </StepShell>
  );
};
