import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { MealOption } from '@shared';
import { nutritionService } from '../../../services/nutrition.service';
import { optionFromParsed } from './componentEdits';

interface Props {
  /** Called with the parsed option; the parent saves it to the meal. */
  onAdd: (option: MealOption) => Promise<void>;
}

/**
 * "250g potatoes" → a priced option. Uses the same ingredient parser as the
 * manual log, so an option is never a number the athlete had to look up.
 */
export const AddOptionRow: React.FC<Props> = ({ onAdd }) => {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const input = text.trim();
    if (!input || busy) return;
    setBusy(true);
    try {
      const parsed = await nutritionService.parseIngredients(input);
      const option = optionFromParsed(parsed.ingredients ?? []);
      if (!option) throw new Error('nothing parsed');
      await onAdd(option);
      setText('');
    } catch {
      Alert.alert(t('common.error'), t('manualFood.parseError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.row}>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder={t('myMeals.addOptionPlaceholder')}
        placeholderTextColor={palette.gray[500]}
        returnKeyType="done"
        onSubmitEditing={submit}
        editable={!busy}
        accessibilityLabel={t('myMeals.addOption')}
      />
      <TouchableOpacity
        style={[styles.button, (!text.trim() || busy) && styles.buttonDisabled]}
        onPress={submit}
        disabled={!text.trim() || busy}
        accessibilityRole="button"
      >
        {busy ? <ActivityIndicator color={palette.black} size="small" /> : <Text style={styles.buttonText}>{t('myMeals.add')}</Text>}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 },
  input: {
    flex: 1,
    color: palette.white,
    backgroundColor: theme.colors.backgroundTertiary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  button: { backgroundColor: palette.brand[500], borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, minWidth: 64, alignItems: 'center' },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: palette.black, fontWeight: '700', fontSize: 14 },
});
