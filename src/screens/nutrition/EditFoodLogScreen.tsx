import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { theme, palette } from '../../theme';
import { KeyboardAwareScreen } from '../../components/ui/KeyboardAwareScreen';
import { TextInput } from '../../components/ui/TextInput';
import { Button } from '../../components/ui/Button';
import { useDeleteFoodLog, useUpdateFoodLog } from '../../hooks/useNutrition';
import { MealType } from '@shared';
import { MealTypePicker } from './MealTypePicker';
import { InlineIcon } from '../../components/ui/InlineIcon';
import { X } from 'phosphor-react-native';

type MacroField = 'calories' | 'protein' | 'carbs' | 'fat';
const MACRO_FIELDS: { key: MacroField; labelKey: string }[] = [
  { key: 'calories', labelKey: 'nutrition.calories' },
  { key: 'protein', labelKey: 'nutrition.protein' },
  { key: 'carbs', labelKey: 'nutrition.carbs' },
  { key: 'fat', labelKey: 'nutrition.fat' },
];

/** Accepts "82,5" as well as "82.5" — the decimal comma is the local default. Null when not a number ≥ 0. */
function parseAmount(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n >= 0 ? n : null;
}

/** Correct or delete a meal that is already in the log. */
export const EditFoodLogScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { log } = useRoute<RouteProp<RootStackParamList, 'EditFoodLog'>>().params;
  const updateFoodLog = useUpdateFoodLog();
  const deleteFoodLog = useDeleteFoodLog();

  const [mealName, setMealName] = useState(log.mealName ?? '');
  const [mealType, setMealType] = useState<MealType>(log.mealType as MealType);
  const [amounts, setAmounts] = useState<Record<MacroField, string>>({
    calories: String(log.calories ?? 0),
    protein: String(log.protein ?? 0),
    carbs: String(log.carbs ?? 0),
    fat: String(log.fat ?? 0),
  });
  const parsed = Object.fromEntries(
    MACRO_FIELDS.map(({ key }) => [key, parseAmount(amounts[key])]),
  ) as Record<MacroField, number | null>;
  const allValid = MACRO_FIELDS.every(({ key }) => parsed[key] !== null);
  const displayName = mealName.trim() || t('nutritionDashboard.untitledMeal');

  const save = async () => {
    try {
      await updateFoodLog.mutateAsync({
        id: log.id,
        changes: {
          mealName: mealName.trim() || undefined,
          mealType,
          calories: Math.round(parsed.calories!),
          protein: parsed.protein!,
          carbs: parsed.carbs!,
          fat: parsed.fat!,
        },
      });
      navigation.goBack();
    } catch {
      Alert.alert(t('common.error'), t('nutritionDashboard.saveError'));
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      t('nutritionDashboard.deleteConfirmTitle'),
      t('nutritionDashboard.deleteConfirmMsg', { name: displayName }),
      [
        { text: t('myMeals.cancel'), style: 'cancel' },
        {
          text: t('nutritionDashboard.deleteMeal'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteFoodLog.mutateAsync(log.id);
              navigation.goBack();
            } catch {
              Alert.alert(t('common.error'), t('nutritionDashboard.deleteError'));
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <Text style={styles.title}>{t('nutritionDashboard.editMeal')}</Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerSide}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={t('a11y.close', { defaultValue: 'Close' })}
        >
          <InlineIcon icon={X} style={styles.closeText} />
        </TouchableOpacity>
      </View>

      <KeyboardAwareScreen contentContainerStyle={styles.content}>
        <TextInput label={t('nutrition.mealName')} value={mealName} onChangeText={setMealName} maxLength={255} />

        <Text style={styles.label}>{t('nutrition.mealCategory')}</Text>
        <MealTypePicker value={mealType} onChange={setMealType} />

        <View style={styles.macroGrid}>
          {MACRO_FIELDS.map(({ key, labelKey }) => (
            <View key={key} style={styles.macroCell}>
              <TextInput
                label={t(labelKey)}
                value={amounts[key]}
                onChangeText={(text) => setAmounts((prev) => ({ ...prev, [key]: text }))}
                keyboardType="decimal-pad"
                error={parsed[key] === null ? t('nutritionDashboard.invalidNumber') : undefined}
              />
            </View>
          ))}
        </View>

        <Button
          label={t('nutritionDashboard.save')}
          onPress={save}
          isLoading={updateFoodLog.isPending}
          disabled={!allValid || deleteFoodLog.isPending}
          isFullWidth
          size="lg"
        />
        <Button
          label={t('nutritionDashboard.deleteMeal')}
          onPress={confirmDelete}
          isLoading={deleteFoodLog.isPending}
          disabled={updateFoodLog.isPending}
          variant="ghost"
          color="error"
          isFullWidth
          style={styles.deleteBtn}
        />
      </KeyboardAwareScreen>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.black },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerSide: { width: 32, alignItems: 'flex-end' },
  title: { fontSize: 18, fontWeight: '700', color: palette.white },
  closeText: { color: palette.mono[88], fontSize: 18, fontWeight: '700' },
  content: { padding: 20, paddingBottom: 40, gap: 16 },
  label: { color: theme.colors.textSecondary, fontSize: 13, fontWeight: '600' },
  macroGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  macroCell: { width: '47%' },
  deleteBtn: { marginTop: 4 },
});
