import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { Button } from '../../../components/ui/Button';
import { componentsFromIngredients, MealComponent, MyMeal, optionLabel, ParsedIngredient, resolveMealSelection } from '@shared';
import { nutritionService } from '../../../services/nutrition.service';
import { newMealPartId } from './componentEdits';

interface Props {
  meal: MyMeal;
  onSave: (components: MealComponent[]) => Promise<void>;
}

/**
 * For a meal saved as totals only: list what is on the plate, check the parsed
 * parts, save them. Saving makes the parts' sum the meal's macros — the preview
 * shows that number next to the old one before anything is written.
 */
export const BreakDownPanel: React.FC<Props> = ({ meal, onSave }) => {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [parts, setParts] = useState<ParsedIngredient[] | null>(null);

  const parse = async () => {
    setParsing(true);
    try {
      const result = await nutritionService.parseIngredients(text.trim());
      setParts(result.ingredients?.length ? result.ingredients : null);
      if (!result.ingredients?.length) Alert.alert(t('common.error'), t('manualFood.parseError'));
    } catch {
      Alert.alert(t('common.error'), t('manualFood.parseError'));
    } finally {
      setParsing(false);
    }
  };

  // Memoized so the ids the athlete saves are the ids the preview was built with.
  const components = useMemo(() => (parts ? componentsFromIngredients(parts, newMealPartId) : null), [parts]);
  const newTotal = components ? resolveMealSelection(components)?.totals.calories : undefined;

  const save = async () => {
    if (!components) return;
    setSaving(true);
    try {
      await onSave(components);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('myMeals.breakDownTitle')}</Text>
      <Text style={styles.body}>{t('myMeals.breakDownBody')}</Text>

      <TextInput
        style={styles.input}
        value={text}
        onChangeText={(v) => { setText(v); setParts(null); }}
        placeholder={t('myMeals.breakDownPlaceholder')}
        placeholderTextColor={palette.gray[500]}
        multiline
        textAlignVertical="top"
        accessibilityLabel={t('myMeals.breakDownTitle')}
      />

      {components && (
        <View style={styles.preview}>
          {components.map(({ id, options: [part] }) => (
            <View key={id} style={styles.previewRow}>
              <Text style={styles.previewName} numberOfLines={1}>{optionLabel(part)}</Text>
              <Text style={styles.previewKcal}>{Math.round(part.calories)} kcal</Text>
            </View>
          ))}
          {newTotal != null && (
            <Text style={styles.compare}>{t('myMeals.breakDownCompare', { kcal: newTotal, saved: meal.calories })}</Text>
          )}
        </View>
      )}

      {parts ? (
        <Button label={t('myMeals.breakDownSave')} onPress={save} isLoading={saving} isFullWidth />
      ) : (
        <Button
          label={t('myMeals.breakDownAction')}
          onPress={parse}
          isLoading={parsing}
          disabled={!text.trim()}
          variant="tinted"
          isFullWidth
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.cardElevated,
    padding: 16,
    gap: 12,
  },
  title: { color: palette.white, fontSize: 16, fontWeight: '700' },
  body: { color: palette.zinc[400], fontSize: 13, lineHeight: 19 },
  input: {
    minHeight: 96,
    color: palette.white,
    backgroundColor: theme.colors.backgroundTertiary,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
  },
  preview: { gap: 6 },
  previewRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  previewName: { flex: 1, color: palette.zinc[200], fontSize: 14 },
  previewKcal: { color: palette.zinc[400], fontSize: 13 },
  compare: { color: palette.brand[400], fontSize: 12, marginTop: 4 },
});
