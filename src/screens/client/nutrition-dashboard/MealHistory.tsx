import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ForkKnife } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';
import { FoodLogResponse } from '@shared';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { mealTypeLabelKey } from '../../nutrition/MealTypePicker';
import { SectionTitle } from './SectionTitle';

interface Props {
  foodLogs: FoodLogResponse[] | undefined;
  selectedDate: string;
  today: string;
}

/**
 * Every meal logged on the selected calendar day. Tap one to correct or delete it.
 * (This used to show only the first three meals of the day with no way to fix any.)
 */
export const MealHistory: React.FC<Props> = ({ foodLogs, selectedDate, today }) => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  // Noon, so the label is the same calendar day in every timezone.
  const dayLabel = new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const title = t('nutrition.historyTitle') + (selectedDate !== today ? ` (${dayLabel})` : '');

  return (
    <>
      <SectionTitle title={title} />
      <View style={styles.historyList}>
          {foodLogs && foodLogs.length > 0 ? (
              foodLogs.map((log) => {
                  const name = log.mealName || t('nutritionDashboard.untitledMeal');
                  return (
                    <TouchableOpacity
                        key={log.id}
                        style={styles.historyItem}
                        onPress={() => navigation.navigate('EditFoodLog', { log })}
                        accessibilityRole="button"
                        accessibilityLabel={t('nutritionDashboard.editMealA11y', { name })}
                    >
                        <View style={styles.historyIcon}>
                            {log.imageUrl ? (
                                <Image source={{ uri: log.imageUrl }} style={styles.historyImage} />
                            ) : (
                                <ForkKnife size={20} weight="bold" color={palette.gray[500]} />
                            )}
                        </View>
                        <View style={styles.historyContent}>
                            <Text style={styles.historyMealName} numberOfLines={2}>{name}</Text>
                            <View style={styles.historyMacros}>
                                <View style={[styles.historyMacroBubble, { backgroundColor: palette.error[800] }]}><Text style={styles.historyMacroText}>P {Math.round(log.protein || 0)}g</Text></View>
                                <View style={[styles.historyMacroBubble, { backgroundColor: palette.warning[800] }]}><Text style={styles.historyMacroText}>C {Math.round(log.carbs || 0)}g</Text></View>
                                <View style={[styles.historyMacroBubble, { backgroundColor: palette.success[800] }]}><Text style={styles.historyMacroText}>F {Math.round(log.fat || 0)}g</Text></View>
                            </View>
                        </View>
                        <View style={styles.historyRight}>
                            <Text style={styles.historyCal}>{Math.round(log.calories || 0)} kcal</Text>
                            <Text style={styles.historyMealType}>{t(mealTypeLabelKey(log.mealType))}</Text>
                        </View>
                    </TouchableOpacity>
                  );
              })
          ) : (
              <View style={styles.historyItem}>
                  <Text style={styles.emptyText}>
                      {selectedDate === today ? t('nutritionDashboard.noMealsToday') : t('nutritionDashboard.noMealsOnDate')}
                  </Text>
              </View>
          )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  historyList: { gap: 12, marginBottom: 40 },
  historyItem: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.cardElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  historyImage: { width: '100%', height: '100%', borderRadius: 24 },
  historyContent: { flex: 1 },
  historyMealName: { fontSize: 15, fontWeight: 'bold', color: palette.white },
  historyMacros: { flexDirection: 'row', gap: 10, marginTop: 6 },
  historyMacroBubble: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  historyMacroText: {
    fontSize: 10,
    color: palette.white,
    fontWeight: 'bold',
  },
  historyRight: { alignItems: 'flex-end', marginLeft: 8 },
  historyCal: { fontSize: 16, fontWeight: 'bold', color: palette.white },
  historyMealType: { fontSize: 11, color: palette.zinc[500], marginTop: 4 },
  emptyText: { color: palette.gray[500], textAlign: 'center', width: '100%' },
});
