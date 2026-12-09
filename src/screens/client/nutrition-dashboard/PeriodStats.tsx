import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { NutritionSummary } from '@shared';

export const PERIOD_FILTERS = ['1d', '1w', '1m', '1y', 'All Time'];

interface Props {
  summary: NutritionSummary | undefined;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

/** Period tabs and the four averages they drive. */
export const PeriodStats: React.FC<Props> = ({ summary, activeFilter, onFilterChange }) => {
  const { t } = useTranslation();
  return (
    <>
      <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
              {PERIOD_FILTERS.map((f) => (
                  <TouchableOpacity
                      key={f}
                      onPress={() => onFilterChange(f)}
                      style={[styles.filterTab, activeFilter === f && styles.filterTabActive]}
                      accessibilityRole="tab"
                      accessibilityLabel={f}
                      accessibilityState={{ selected: activeFilter === f }}
                  >
                      <Text style={[styles.filterTabText, activeFilter === f && styles.filterTabTextActive]}>{f}</Text>
                  </TouchableOpacity>
              ))}
          </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary?.avgCalories ?? '—'}</Text>
          <Text style={styles.statLabel}>{t('nutrition.avgKcal')}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary?.avgProtein ?? '—'}g</Text>
          <Text style={styles.statLabel}>{t('nutrition.avgProtein')}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary?.loggedDays ?? '—'}</Text>
          <Text style={styles.statLabel}>{t('nutrition.daysLogged')}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: (summary?.proteinHitRate ?? 0) >= 70 ? palette.brand[400] : palette.warning[500] }]}>
            {summary?.proteinHitRate ?? '—'}%
          </Text>
          <Text style={styles.statLabel}>{t('nutrition.proteinGoal')}</Text>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  filterContainer: {
    marginTop: 20,
    marginBottom: 30,
    backgroundColor: theme.glass.fill,
    borderRadius: 12,
    padding: 4,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  filterTabActive: {
    backgroundColor: theme.glass.fillStrong,
  },
  filterTabText: { color: palette.zinc[500], fontSize: 12 },
  filterTabTextActive: { color: palette.white, fontWeight: 'bold' },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: '44%',
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  statValue: {
    fontSize: 26,
    fontWeight: 'bold',
    color: palette.white,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    color: palette.zinc[500],
    marginTop: 4,
    textAlign: 'center',
  },
});
