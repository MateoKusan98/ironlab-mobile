import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { theme, palette } from '../../../theme';
import { KeyboardAwareScreen } from '../../../components/ui/KeyboardAwareScreen';
import { Button } from '../../../components/ui/Button';
import { MealComponent, MealOption, MealSelection, MealType, resolveMealSelection } from '@shared';
import { useLogMyMeal, useMyMeal, useSaveMealComponents } from '../../../hooks/useMealLibrary';
import { localDateStr } from '../../../utils/localDate';
import { MealTypePicker, mealTypeForHour } from '../MealTypePicker';
import { ComponentPicker } from './ComponentPicker';
import { BreakDownPanel } from './BreakDownPanel';
import { addOption, removeOption } from './componentEdits';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { X } from 'phosphor-react-native';

/**
 * Log a saved meal — as saved, or with any part swapped ("this, but potatoes").
 * The totals shown are computed by the same shared function the server logs
 * with, so the number on the button is the number in the diary.
 */
export const MealLogScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { mealId } = useRoute<RouteProp<RootStackParamList, 'MealLog'>>().params;
  const { meal, isLoading } = useMyMeal(mealId);
  const logMeal = useLogMyMeal();
  const saveComponents = useSaveMealComponents();

  const [selection, setSelection] = useState<MealSelection>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [mealType, setMealType] = useState<MealType>(() => mealTypeForHour(new Date().getHours()));

  if (!meal) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        {isLoading ? <ActivityIndicator color={palette.brand[400]} /> : <Text style={styles.muted}>{t('myMeals.loadError')}</Text>}
      </SafeAreaView>
    );
  }

  const components = meal.components ?? [];
  const resolved = components.length ? resolveMealSelection(components, selection) : null;
  const totals = resolved?.totals ?? { calories: meal.calories, protein: meal.protein, carbs: meal.carbs, fat: meal.fat };

  const persist = async (next: MealComponent[]) => {
    try {
      await saveComponents.mutateAsync({ mealId: meal.id, components: next });
    } catch (e) {
      Alert.alert(t('common.error'), t('myMeals.saveError'));
      throw e;
    }
  };

  const handleAddOption = async (componentId: string, option: MealOption) => {
    await persist(addOption(components, componentId, option));
    // Adding a swap is almost always because the athlete is eating it now.
    setSelection((prev) => ({ ...prev, [componentId]: option.id }));
  };

  const handleRemoveOption = (componentId: string, optionId: string) => {
    if (selection[componentId] === optionId) {
      setSelection(({ [componentId]: _dropped, ...rest }) => rest);
    }
    persist(removeOption(components, componentId, optionId)).catch(() => {});
  };

  const handleLog = async () => {
    try {
      await logMeal.mutateAsync({ mealId: meal.id, input: { mealType, date: localDateStr(), selection } });
      Alert.alert(t('common.success'), t('myMeals.loggedSuccess', { name: meal.name }));
      navigation.navigate('ClientApp');
    } catch {
      Alert.alert(t('common.error'), t('myMeals.logError'));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={2}>{meal.name}</Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={t('a11y.close', { defaultValue: 'Close' })}
        >
          <InlineIcon icon={X} style={styles.closeText} />
        </TouchableOpacity>
      </View>

      <KeyboardAwareScreen contentContainerStyle={styles.content}>
        {components.length > 0 ? (
          <>
            <Text style={styles.sectionLabel}>{t('myMeals.components')}</Text>
            <Text style={styles.hint}>{t('myMeals.tapToSwap')}</Text>
            {components.map((component) => (
              <ComponentPicker
                key={component.id}
                component={component}
                selectedOptionId={selection[component.id] ?? component.defaultOptionId}
                expanded={expandedId === component.id}
                onToggle={() => setExpandedId((id) => (id === component.id ? null : component.id))}
                onSelect={(optionId) => setSelection((prev) => ({ ...prev, [component.id]: optionId }))}
                onAddOption={(option) => handleAddOption(component.id, option)}
                onRemoveOption={(optionId) => handleRemoveOption(component.id, optionId)}
              />
            ))}
          </>
        ) : (
          <BreakDownPanel meal={meal} onSave={persist} />
        )}

        <View style={styles.totals}>
          <Text style={styles.totalKcal}>{totals.calories} kcal</Text>
          <Text style={styles.totalMacros}>P {totals.protein}g · C {totals.carbs}g · F {totals.fat}g</Text>
        </View>

        <Text style={styles.sectionLabel}>{t('myMeals.logAs')}</Text>
        <MealTypePicker value={mealType} onChange={setMealType} />

        <Button
          label={t('myMeals.logMeal')}
          onPress={handleLog}
          isLoading={logMeal.isPending}
          disabled={saveComponents.isPending}
          isFullWidth
          size="lg"
        />
      </KeyboardAwareScreen>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.black },
  centered: { alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: { flex: 1, fontSize: 22, fontWeight: '700', color: palette.white },
  closeText: { color: palette.mono[88], fontSize: 18, fontWeight: '700', paddingTop: 4 },
  content: { padding: 20, paddingBottom: 40, gap: 12 },
  sectionLabel: { color: palette.white, fontSize: 15, fontWeight: '700', marginTop: 8 },
  hint: { color: palette.zinc[500], fontSize: 12, marginTop: -6 },
  muted: { color: palette.zinc[500], fontSize: 14 },
  totals: {
    backgroundColor: theme.glass.fill,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  totalKcal: { color: palette.brand[400], fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  totalMacros: { color: palette.zinc[400], fontSize: 13, fontWeight: '600' },
});
