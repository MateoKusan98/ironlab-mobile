import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { TextInput } from '../../../components/ui';
import { MealMacros } from '@shared';
import { Avocado, Bread, Cow, Fire } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { InlineIcon } from '../../../components/ui/InlineIcon';

export type MacroInputs = Record<keyof MealMacros, string>;

const FIELDS: { key: keyof MealMacros; labelKey: string; icon: Icon }[] = [
  { key: 'calories', labelKey: 'nutrition.calories', icon: Fire },
  { key: 'protein', labelKey: 'nutrition.protein', icon: Cow },
  { key: 'carbs', labelKey: 'nutrition.carbs', icon: Bread },
  { key: 'fat', labelKey: 'nutrition.fat', icon: Avocado },
];

interface Props {
  /** When set, the totals ARE the ingredients' sum and are shown read-only. */
  derived: MealMacros | null;
  inputs: MacroInputs;
  onChange: (next: MacroInputs) => void;
}

/**
 * With ingredients listed, the totals are computed from them and cannot be typed
 * over — a total that disagrees with its own ingredients is the bug this form
 * used to produce. Without ingredients, the athlete types the totals.
 */
export const MacroTotalsFields: React.FC<Props> = ({ derived, inputs, onChange }) => {
  const { t } = useTranslation();
  return (
    <>
      <Text style={styles.hint}>
        {derived ? t('manualFood.totalsFromIngredients') : t('manualFood.macrosManualHint')}
      </Text>
      <View style={styles.grid}>
        {FIELDS.map(({ key, labelKey, icon }) => (
          <View key={key} style={styles.cell}>
            <TextInput
              label={t(labelKey)}
              value={derived ? String(derived[key]) : inputs[key]}
              onChangeText={(text) => onChange({ ...inputs, [key]: text })}
              keyboardType="decimal-pad"
              editable={!derived}
              leftIcon={<InlineIcon icon={icon} size={16} weight="duotone" color={palette.brand[400]} />}
              style={derived ? styles.readOnly : undefined}
            />
          </View>
        ))}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  hint: { color: palette.gray[400], fontSize: 12, marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cell: { width: '48%' },
  readOnly: { opacity: 0.7, backgroundColor: theme.glass.fill, borderWidth: 1, borderColor: theme.glass.border, borderTopColor: theme.glass.borderTop },
});
