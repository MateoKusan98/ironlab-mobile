import React from 'react';
import { View, Text } from 'react-native';
import type { AthleteStats } from '../../../services/session.service';
import { Fire, Timer, Heart, Pulse } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { formatVolume } from '../../../units/weight';
import { useTranslation } from 'react-i18next';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { fmtNum, MOOD_ICON } from './statsMeta';
import { SectionCard } from './StatsCards';
import { EnergyDots, Heatmap, DayOfWeekBars } from './StatsCharts';
import { styles } from './stats.styles';

/** Consistency, readiness, cardio and mood. */
export const WellbeingTab: React.FC<{ stats: AthleteStats }> = ({ stats }) => {
  const unit = useLiftingUnit();
  const { t } = useTranslation();
  const { overview, consistency, cardio, wellbeing } = stats;

  return (
    <>
      <SectionCard title={t('stats.consistency')} accentColor={palette.success[500]} subtitle={t('stats.lastYear')}>
        <Heatmap data={consistency.heatmap} />
        <View style={styles.consSummary}>
          <View style={styles.consItem}>
            <Text style={styles.consVal}>{consistency.totalTrainingDays}</Text>
            <Text style={styles.consLabel}>{t('stats.trainingDays')}</Text>
          </View>
          <View style={styles.consItem}>
            <Text style={styles.consVal}>{consistency.longestWeekStreak}w</Text>
            <Text style={styles.consLabel}>{t('stats.longestStreak')}</Text>
          </View>
          <View style={styles.consItem}>
            <Text style={styles.consVal}>{consistency.avgSessionsPerWeek}</Text>
            <Text style={styles.consLabel}>{t('stats.perWeekAvg')}</Text>
          </View>
        </View>
      </SectionCard>

      <SectionCard title={t('stats.trainingDaysOfWeek')}>
        <DayOfWeekBars counts={consistency.dayOfWeekCounts} />
      </SectionCard>

      <SectionCard title={t('stats.readinessRecovery')} accentColor={palette.success[500]}>
        <View style={styles.wellRow}>
          <View style={styles.wellItem}>
            <Text style={styles.wellVal}>
              {wellbeing.avgEnergyLevel != null ? wellbeing.avgEnergyLevel : '—'}
              {wellbeing.avgEnergyLevel != null && <Text style={styles.wellUnit}>/5</Text>}
            </Text>
            <Text style={styles.wellLabel}>{t('stats.avgEnergy')}</Text>
            {wellbeing.avgEnergyLevel != null && <EnergyDots value={wellbeing.avgEnergyLevel} />}
          </View>
          <View style={styles.wellDivider} />
          <View style={styles.wellItem}>
            <Text style={styles.wellVal}>
              {wellbeing.avgSleepHours != null ? wellbeing.avgSleepHours : '—'}
              {wellbeing.avgSleepHours != null && <Text style={styles.wellUnit}>hr</Text>}
            </Text>
            <Text style={styles.wellLabel}>{t('stats.avgSleep')}</Text>
            {wellbeing.avgSleepHours != null && (
              <Text style={{ fontSize: 11, color: wellbeing.avgSleepHours >= 7 ? palette.success[500] : palette.warning[500], marginTop: 4 }}>
                {wellbeing.avgSleepHours >= 8 ? t('stats.optimal') : wellbeing.avgSleepHours >= 7 ? t('stats.good') : wellbeing.avgSleepHours >= 6 ? t('stats.fair') : t('stats.low')}
              </Text>
            )}
          </View>
        </View>
      </SectionCard>

      {cardio.totalSessions > 0 && (
        <SectionCard title={t('stats.cardio')} accentColor={palette.error[500]}>
          <View style={styles.cardioGrid}>
            <View style={styles.cardioItem}>
              <Heart size={18} weight="fill" color={palette.error[500]} />
              <Text style={styles.cardioVal}>{cardio.totalSessions}</Text>
              <Text style={styles.cardioLabel}>{t('stats.sessions')}</Text>
            </View>
            <View style={styles.cardioItem}>
              <Timer size={18} weight="regular" color={palette.brand[400]} />
              <Text style={styles.cardioVal}>{cardio.totalMinutes}m</Text>
              <Text style={styles.cardioLabel}>{t('stats.duration')}</Text>
            </View>
            <View style={styles.cardioItem}>
              <Pulse size={18} weight="regular" color={palette.warning[500]} />
              <Text style={styles.cardioVal}>{cardio.totalDistanceKm}km</Text>
              <Text style={styles.cardioLabel}>{t('stats.distance')}</Text>
            </View>
            <View style={styles.cardioItem}>
              <Fire size={18} weight="fill" color={palette.brand[500]} />
              <Text style={styles.cardioVal}>{fmtNum(cardio.totalCalories)}</Text>
              <Text style={styles.cardioLabel}>{t('stats.calories')}</Text>
            </View>
          </View>
        </SectionCard>
      )}

      {Object.keys(wellbeing.moodDistribution).length > 0 && (
        <SectionCard title={t('stats.moodDistribution')}>
          {(['elite', 'great', 'good', 'neutral', 'tired'] as const)
            .filter(m => wellbeing.moodDistribution[m])
            .map(mood => {
              const count = wellbeing.moodDistribution[mood] ?? 0;
              const pct = overview.totalSessions > 0 ? Math.round((count / overview.totalSessions) * 100) : 0;
              return (
                <View key={mood} style={styles.moodRow}>
                  <View style={styles.moodEmoji}>{MOOD_ICON[mood]}</View>
                  <Text style={styles.moodLabel}>{mood.charAt(0).toUpperCase() + mood.slice(1)}</Text>
                  <View style={styles.moodBarBg}>
                    <View style={[styles.moodBarFill, { width: `${pct}%` }]} />
                  </View>
                  <Text style={styles.moodPct}>{pct}%</Text>
                </View>
              );
            })}
        </SectionCard>
      )}

      <SectionCard title={t('stats.allTimeTotals')}>
        <View style={styles.totalsGrid}>
          <View style={styles.totalItem}>
            <Text style={styles.totalVal}>{formatVolume(overview.totalVolumeKg, unit)}</Text>
            <Text style={styles.totalLabel}>{t('stats.weightMoved')}</Text>
          </View>
          <View style={styles.totalItem}>
            <Text style={styles.totalVal}>{overview.totalReps.toLocaleString()}</Text>
            <Text style={styles.totalLabel}>{t('stats.totalReps')}</Text>
          </View>
          <View style={styles.totalItem}>
            <Text style={styles.totalVal}>{overview.totalSets.toLocaleString()}</Text>
            <Text style={styles.totalLabel}>{t('stats.totalSets')}</Text>
          </View>
          <View style={styles.totalItem}>
            <Text style={styles.totalVal}>{overview.totalSessions}</Text>
            <Text style={styles.totalLabel}>{t('stats.sessions')}</Text>
          </View>
        </View>
      </SectionCard>
    </>
  );
};
