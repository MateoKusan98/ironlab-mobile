import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { TrendDown, TrendUp } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';
import { useCalorieAdaptation } from '../../../hooks/useNutrition';

/**
 * The latest change the server made to the calorie target from the weigh-in trend.
 * Built from the numbers, not the stored `reason`: that string is English-only
 * and written once at adjustment time. No adjustment yet → nothing to say.
 */
export const CalorieAdaptationCard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { data } = useCalorieAdaptation();
  const latest = data?.history.at(-1);
  if (!latest) return null;

  const lowered = latest.toCalories < latest.fromCalories;
  const Icon = lowered ? TrendDown : TrendUp;
  const trend = `${latest.weightTrendKgPerWeek > 0 ? '+' : ''}${latest.weightTrendKgPerWeek.toFixed(2)}`;
  const date = new Date(`${latest.date}T12:00:00`).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' });

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Icon size={16} weight="bold" color={palette.brand[400]} />
        <Text style={styles.label}>{t('nutritionDashboard.adaptationTitle')}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      <Text style={styles.change}>
        {latest.fromCalories} → <Text style={styles.changeTo}>{latest.toCalories} kcal</Text>
      </Text>
      <Text style={styles.body}>
        {t(lowered ? 'nutritionDashboard.adaptationLowered' : 'nutritionDashboard.adaptationRaised', { trend })}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.glass.fill,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
    borderRadius: theme.card.radius,
    padding: 16,
    marginHorizontal: 4,
    marginBottom: 24,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  label: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: palette.brand[400],
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  date: { fontSize: 12, color: palette.zinc[500] },
  change: { fontSize: 20, fontWeight: '700', color: palette.zinc[400], marginBottom: 6 },
  changeTo: { color: palette.white },
  body: { color: palette.zinc[300], fontSize: 13, lineHeight: 19 },
});
