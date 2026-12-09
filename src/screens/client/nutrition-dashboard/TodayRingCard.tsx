import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Flame } from 'phosphor-react-native';
import { theme, palette, alpha } from '../../../theme';
import { MacroTotals } from '@shared';
import { SectionTitle } from './SectionTitle';

interface Props {
  todayTotals: MacroTotals;
  targets: MacroTotals;
  cardioCaloriesBurned: number;
}

/** Today's calories against target as a ring, plus the three macro bars. */
export const TodayRingCard: React.FC<Props> = ({ todayTotals, targets, cardioCaloriesBurned }) => {
  const { t } = useTranslation();

  // Net calories = consumed - cardio burned. Remaining = target - net
  const netCalories = Math.max(0, todayTotals.calories - cardioCaloriesBurned);
  const netRemaining = Math.max(0, Math.round(targets.calories - netCalories));

  // Calculate percentage for circular progress (based on net calories)
  const progressPercent = Math.min(100, (netCalories / targets.calories) * 100);

  return (
    <>
      <SectionTitle title={t('nutrition.insight')} />
      <View style={styles.insightCard}>
          <View style={styles.insightRow}>
              <View style={styles.insightStat}>
                  <Text style={styles.insightStatValue}>{Math.round(todayTotals.calories)}</Text>
                  <Text style={styles.insightStatLabel}>{t('nutrition.consumed')}</Text>
              </View>
              <View style={styles.insightRing}>
                  <View style={[styles.ringFill, {
                      borderColor: theme.colors.cardElevated,
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0
                  }]} />

                  <View style={[styles.ringFill, {
                      borderTopColor: palette.brand[500],
                      borderRightColor: progressPercent >= 25 ? palette.brand[500] : 'transparent',
                      borderBottomColor: progressPercent >= 50 ? palette.brand[500] : 'transparent',
                      borderLeftColor: progressPercent >= 75 ? palette.brand[500] : 'transparent',
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0
                  }]} />

                  <View style={styles.ringInner}>
                      <Text style={styles.ringValue}>{netRemaining}</Text>
                      <Text style={styles.ringLabel}>{t('nutrition.remaining')}</Text>
                  </View>
              </View>
              <View style={styles.insightStat}>
                  <Text style={styles.insightStatValue}>{Math.round(targets.calories)}</Text>
                  <Text style={styles.insightStatLabel}>{t('nutrition.target')}</Text>
              </View>
          </View>

          {cardioCaloriesBurned > 0 && (
            <View style={styles.cardioBurnRow}>
              <Flame size={14} weight="fill" color={palette.brand[500]} />
              <Text style={styles.cardioBurnText}>
                {t('nutritionDashboard.cardioBurn', { burned: Math.round(cardioCaloriesBurned), net: Math.round(netCalories) })}
              </Text>
            </View>
          )}

          <View style={styles.macroInsights}>
              <View style={styles.macroInsightItem}>
                  <Text style={styles.macroInsightLabel}>{t('nutrition.protein').replace(' (g)', '')}</Text>
                  <View style={styles.macroBack}><View style={[styles.macroFill, { width: `${Math.min(100, (todayTotals.protein / targets.protein) * 100)}%`, backgroundColor: palette.brand[500] }]} /></View>
                  <Text style={styles.macroInsightValue}>{Math.round(todayTotals.protein)}/{Math.round(targets.protein)}g</Text>
              </View>
              <View style={styles.macroInsightItem}>
                  <Text style={styles.macroInsightLabel}>{t('nutrition.fat').replace(' (g)', '')}</Text>
                  <View style={styles.macroBack}><View style={[styles.macroFill, { width: `${Math.min(100, (todayTotals.fat / targets.fat) * 100)}%`, backgroundColor: palette.info[500] }]} /></View>
                  <Text style={styles.macroInsightValue}>{Math.round(todayTotals.fat)}/{Math.round(targets.fat)}g</Text>
              </View>
              <View style={styles.macroInsightItem}>
                  <Text style={styles.macroInsightLabel}>{t('nutrition.carbs').replace(' (g)', '')}</Text>
                  <View style={styles.macroBack}><View style={[styles.macroFill, { width: `${Math.min(100, (todayTotals.carbs / targets.carbs) * 100)}%`, backgroundColor: palette.warning[500] }]} /></View>
                  <Text style={styles.macroInsightValue}>{Math.round(todayTotals.carbs)}/{Math.round(targets.carbs)}g</Text>
              </View>
          </View>

      </View>
    </>
  );
};

const styles = StyleSheet.create({
  insightCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
    marginBottom: 40,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  insightStat: { alignItems: 'center', width: 60 },
  insightStatValue: { fontSize: 18, color: palette.white, fontWeight: 'bold' },
  insightStatLabel: { fontSize: 10, color: palette.zinc[500], marginTop: 4 },
  insightRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringFill: {
    borderWidth: 8,
    borderRadius: 70,
  },
  ringInner: { alignItems: 'center' },
  ringValue: { fontSize: 28, fontWeight: 'bold', color: palette.white },
  ringLabel: { fontSize: 12, color: palette.zinc[500] },
  macroInsights: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroInsightItem: { flex: 1, alignItems: 'center' },
  macroInsightLabel: { fontSize: 10, color: palette.zinc[500], marginBottom: 8 },
  macroBack: { height: 4, backgroundColor: theme.glass.fillStrong, width: '80%', borderRadius: 2, marginBottom: 8 },
  macroFill: { height: '100%', borderRadius: 2 },
  macroInsightValue: { fontSize: 12, color: palette.white, fontWeight: 'bold' },
  cardioBurnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: alpha(palette.brand[500], 0.1),
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'center',
    marginBottom: 16,
  },
  cardioBurnText: { color: palette.brand[500], fontSize: 12, fontWeight: '600' },
});
