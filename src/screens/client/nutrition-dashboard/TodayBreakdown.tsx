import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Fire, Trophy, Lightning } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';
import { NutritionSummary } from '@shared';
import { mealTypeLabelKey } from '../../nutrition/MealTypePicker';

interface Props {
  summary: NutritionSummary | undefined;
}

/** Today's macro split, the streak/records row and today's kcal by meal type. */
export const TodayBreakdown: React.FC<Props> = ({ summary }) => {
  const { t } = useTranslation();
  return (
    <>
      {summary?.macroSplit && (summary.macroSplit.protein + summary.macroSplit.carbs + summary.macroSplit.fat) > 0 && (
        <View style={styles.macroSplitCard}>
          <Text style={styles.macroSplitTitle}>{t('nutrition.macroSplit')}</Text>
          <View style={styles.macroSplitBar}>
            <View style={[styles.macroSplitSegment, { flex: summary.macroSplit.protein || 0.01, backgroundColor: palette.brand[500] }]} />
            <View style={[styles.macroSplitSegment, { flex: summary.macroSplit.carbs || 0.01, backgroundColor: palette.warning[500] }]} />
            <View style={[styles.macroSplitSegment, { flex: summary.macroSplit.fat || 0.01, backgroundColor: palette.info[500] }]} />
          </View>
          <View style={styles.macroSplitLegend}>
            <View style={styles.macroSplitLegendItem}>
              <View style={[styles.macroSplitDot, { backgroundColor: palette.brand[500] }]} />
              <Text style={styles.macroSplitLegendText}>P {summary.macroSplit.protein}%</Text>
            </View>
            <View style={styles.macroSplitLegendItem}>
              <View style={[styles.macroSplitDot, { backgroundColor: palette.warning[500] }]} />
              <Text style={styles.macroSplitLegendText}>C {summary.macroSplit.carbs}%</Text>
            </View>
            <View style={styles.macroSplitLegendItem}>
              <View style={[styles.macroSplitDot, { backgroundColor: palette.info[500] }]} />
              <Text style={styles.macroSplitLegendText}>F {summary.macroSplit.fat}%</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.consistencyRow}>
        <View style={styles.consistencyCard}>
          <Fire size={22} weight="fill" color={palette.brand[500]} style={{ marginBottom: 6 }} />
          <Text style={styles.consistencyBig}>{summary?.streak ?? 0}</Text>
          <Text style={styles.consistencyLabel}>{t('nutrition.dayStreak')}</Text>
        </View>
        <View style={styles.consistencyCard}>
          <Trophy size={22} weight="fill" color={palette.brand[400]} style={{ marginBottom: 6 }} />
          <Text style={styles.consistencyBig}>{summary?.bestProtein ?? 0}g</Text>
          <Text style={styles.consistencyLabel}>{t('nutrition.bestProtein')}</Text>
        </View>
        <View style={styles.consistencyCard}>
          <Lightning size={22} weight="fill" color={palette.yellow[500]} style={{ marginBottom: 6 }} />
          <Text style={styles.consistencyBig}>{summary?.bestCalories ?? 0}</Text>
          <Text style={styles.consistencyLabel}>{t('nutrition.bestKcal')}</Text>
        </View>
      </View>

      {summary?.mealTypeBreakdown && Object.keys(summary.mealTypeBreakdown).length > 0 && (
        <View style={styles.mealBreakdownCard}>
          <Text style={styles.mealBreakdownTitle}>{t('nutrition.todayByMealType')}</Text>
          {Object.entries(summary.mealTypeBreakdown)
            .sort(([, a], [, b]) => (b as number) - (a as number))
            .map(([type, kcal]) => {
              const total = Object.values(summary.mealTypeBreakdown as Record<string, number>).reduce((s, v) => s + v, 0);
              const pct = total > 0 ? Math.round(((kcal as number) / total) * 100) : 0;
              return (
                <View key={type} style={styles.mealBreakdownRow}>
                  <Text style={styles.mealBreakdownType}>{t(mealTypeLabelKey(type))}</Text>
                  <View style={styles.mealBreakdownBarWrap}>
                    <View style={[styles.mealBreakdownBar, { width: `${pct}%` }]} />
                  </View>
                  <Text style={styles.mealBreakdownKcal}>{Math.round(kcal as number)} kcal</Text>
                </View>
              );
            })}
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  macroSplitCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  macroSplitTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.white,
    marginBottom: 12,
  },
  macroSplitBar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  macroSplitSegment: {
    height: '100%',
  },
  macroSplitLegend: {
    flexDirection: 'row',
    gap: 16,
  },
  macroSplitLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  macroSplitDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  macroSplitLegendText: {
    fontSize: 12,
    color: palette.zinc[400],
    fontWeight: '600',
  },
  consistencyRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  consistencyCard: {
    flex: 1,
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  consistencyBig: {
    fontSize: 20,
    fontWeight: 'bold',
    color: palette.white,
    letterSpacing: -0.5,
  },
  consistencyLabel: {
    fontSize: 10,
    color: palette.zinc[500],
    marginTop: 3,
    textAlign: 'center',
  },
  mealBreakdownCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  mealBreakdownTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.white,
    marginBottom: 14,
  },
  mealBreakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  mealBreakdownType: {
    width: 72,
    fontSize: 12,
    color: palette.zinc[400],
    fontWeight: '600',
  },
  mealBreakdownBarWrap: {
    flex: 1,
    height: 6,
    backgroundColor: theme.glass.fillStrong,
    borderRadius: 3,
    overflow: 'hidden',
  },
  mealBreakdownBar: {
    height: '100%',
    backgroundColor: palette.brand[500],
    borderRadius: 3,
  },
  mealBreakdownKcal: {
    width: 64,
    fontSize: 11,
    color: palette.zinc[500],
    textAlign: 'right',
  },
});
