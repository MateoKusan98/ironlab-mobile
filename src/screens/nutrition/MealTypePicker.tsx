import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../theme';
import { MealType } from '@shared';

export const MEAL_TYPE_ORDER: MealType[] = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER, MealType.SNACK];

/** i18n key for a meal slot's name — the one mapping every nutrition screen uses. */
export const mealTypeLabelKey = (type: string): string => `nutrition.${type.toLowerCase()}`;

/**
 * A sensible pre-selection from the local clock — before 11 breakfast, before 16
 * lunch, before 22 dinner, otherwise a snack. Only a default: one tap changes it.
 */
export function mealTypeForHour(hour: number): MealType {
  if (hour < 11) return MealType.BREAKFAST;
  if (hour < 16) return MealType.LUNCH;
  if (hour < 22) return MealType.DINNER;
  return MealType.SNACK;
}

interface Props {
  value: MealType;
  onChange: (type: MealType) => void;
}

/** One-tap choice of breakfast / lunch / dinner / snack. */
export const MealTypePicker: React.FC<Props> = ({ value, onChange }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {MEAL_TYPE_ORDER.map((type) => {
        const selected = type === value;
        return (
          <TouchableOpacity
            key={type}
            onPress={() => onChange(type)}
            style={[styles.chip, selected && styles.chipSelected]}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{t(mealTypeLabelKey(type))}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: theme.glass.fillStrong,
    borderWidth: 1,
    borderColor: theme.colors.cardElevated,
  },
  chipSelected: { backgroundColor: palette.brand[500], borderColor: palette.brand[500] },
  chipText: { color: palette.zinc[400], fontSize: 13, fontWeight: '600' },
  chipTextSelected: { color: palette.black },
});
