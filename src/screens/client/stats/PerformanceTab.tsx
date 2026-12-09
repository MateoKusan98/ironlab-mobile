import React from 'react';
import { View, Text } from 'react-native';
import type { AthleteStats } from '../../../services/session.service';
import { Barbell, Timer, Gauge, ChartLineUp } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { formatNumber, formatVolume, formatWeight, loggedInUnit } from '../../../units/weight';
import { useTranslation } from 'react-i18next';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { SectionCard } from './StatsCards';
import { WeeklyBarChart } from './StatsCharts';
import { MainLiftCard, ExerciseRow, ProgressionRow, StrengthLiftRow } from './StatsRows';
import { styles } from './stats.styles';

/** Strength standards, volume, intensity and density — how the training itself is going. */
export const PerformanceTab: React.FC<{ stats: AthleteStats }> = ({ stats }) => {
  const unit = useLiftingUnit();
  const { t } = useTranslation();
  const { mainLifts, weeklyVolume, topExercises, exerciseProgression, intensity, density, strengthStandards } = stats;

  return (
    <>
      <SectionCard title={t('stats.strengthStandards')} accentColor={palette.brand[500]}>
        <View style={styles.liftGrid}>
          {Object.entries(mainLifts).map(([key, data]) => (
            <MainLiftCard key={key} liftKey={key} data={data} />
          ))}
        </View>
        <Text style={styles.liftFootnote}>{t('stats.epleyFormula')}</Text>
      </SectionCard>

      {strengthStandards.available && (
        <SectionCard
          title={t('stats.strengthLevel')}
          accentColor={palette.yellow[500]}
          subtitle={t('stats.strengthLevelSub', { bw: strengthStandards.bodyweightKg })}
        >
          {(['squat', 'benchPress', 'deadlift'] as const).map(key => {
            const lift = strengthStandards.lifts[key];
            return lift ? <StrengthLiftRow key={key} liftKey={key} lift={lift} /> : null;
          })}
          <View style={styles.ssTotals}>
            <View style={styles.ssTotalItem}>
              <Text style={styles.ssTotalVal}>{strengthStandards.total != null ? formatWeight(strengthStandards.total, unit) : '—'}</Text>
              <Text style={styles.ssTotalLabel}>{t('stats.big3Total')}</Text>
            </View>
            <View style={styles.ssTotalItem}>
              <Text style={styles.ssTotalVal}>{strengthStandards.totalRatio ?? '—'}×</Text>
              <Text style={styles.ssTotalLabel}>{t('stats.bodyweightRatio')}</Text>
            </View>
            <View style={styles.ssTotalItem}>
              <Text style={styles.ssTotalVal}>{strengthStandards.dots ?? '—'}</Text>
              <Text style={styles.ssTotalLabel}>{t('stats.dotsScore')}</Text>
            </View>
          </View>
        </SectionCard>
      )}

      <SectionCard title={t('stats.weeklyVolume')}>
        <WeeklyBarChart data={weeklyVolume} />
        <View style={styles.weekSummaryRow}>
          <View style={styles.weekSummaryItem}>
            <Text style={styles.weekSummaryVal}>{formatVolume(weeklyVolume.reduce((s, w) => s + w.volumeKg, 0), unit)}</Text>
            <Text style={styles.weekSummaryLabel}>{t('stats.weekTotal')}</Text>
          </View>
          <View style={styles.weekSummaryItem}>
            <Text style={styles.weekSummaryVal}>{weeklyVolume.reduce((s, w) => s + w.sessions, 0)}</Text>
            <Text style={styles.weekSummaryLabel}>{t('history.sessions').toLowerCase()}</Text>
          </View>
          <View style={styles.weekSummaryItem}>
            <Text style={styles.weekSummaryVal}>{formatVolume(weeklyVolume[weeklyVolume.length - 1]?.volumeKg ?? 0, unit)}</Text>
            <Text style={styles.weekSummaryLabel}>{t('stats.thisWeek').toLowerCase()}</Text>
          </View>
        </View>
      </SectionCard>

      {(intensity.avgRpe != null || intensity.trend.some(x => x.avgIntensityPct != null)) && (
        <SectionCard title={t('stats.intensityTrend')}>
          <View style={styles.intHeader}>
            <View style={styles.intStat}>
              <Gauge size={18} weight="fill" color={palette.brand[400]} />
              <Text style={styles.intVal}>{intensity.avgRpe ?? '—'}</Text>
              <Text style={styles.intLabel}>{t('stats.avgRpe')}</Text>
            </View>
            <View style={styles.intStat}>
              <ChartLineUp size={18} weight="bold" color={palette.success[500]} />
              <Text style={styles.intVal}>
                {(() => {
                  const last = [...intensity.trend].reverse().find(x => x.avgIntensityPct != null);
                  return last?.avgIntensityPct != null ? `${last.avgIntensityPct}%` : '—';
                })()}
              </Text>
              <Text style={styles.intLabel}>{t('stats.recentIntensity')}</Text>
            </View>
          </View>
          <View style={styles.intTrendRow}>
            {intensity.trend.map((w, i) => {
              const h = w.avgRpe != null ? (w.avgRpe / 10) * 100 : 2;
              return (
                <View key={i} style={styles.intCol}>
                  <View style={[styles.intBar, { height: `${Math.max(h, 2)}%`, backgroundColor: w.avgRpe != null ? palette.brand[500] : palette.gray[700] }]} />
                  <Text style={styles.intColLabel}>{w.label.split(' ')[1]}</Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.liftFootnote}>{t('stats.rpeFootnote')}</Text>
        </SectionCard>
      )}

      <SectionCard title={t('stats.workoutDensity')}>
        <View style={styles.densityGrid}>
          <View style={styles.densityItem}>
            <Timer size={20} weight="regular" color={palette.brand[400]} />
            <Text style={styles.densityVal}>{density.avgRestSeconds != null ? `${density.avgRestSeconds}s` : '—'}</Text>
            <Text style={styles.densityLabel}>{t('stats.avgRest')}</Text>
          </View>
          <View style={styles.densityItem}>
            <Gauge size={20} weight="regular" color={palette.success[500]} />
            <Text style={styles.densityVal}>{density.avgDensityKgPerMin != null ? formatNumber(Math.round(loggedInUnit(density.avgDensityKgPerMin, unit))) : '—'}</Text>
            <Text style={styles.densityLabel}>{unit === 'lb' ? 'lb / min' : t('stats.kgPerMin')}</Text>
          </View>
          <View style={styles.densityItem}>
            <Barbell size={20} weight="regular" color={palette.violet[400]} />
            <Text style={styles.densityVal}>{density.avgSetsPerSession}</Text>
            <Text style={styles.densityLabel}>{t('stats.setsPerSession')}</Text>
          </View>
        </View>
      </SectionCard>

      {exerciseProgression.length > 0 && (
        <SectionCard title={t('stats.strengthProgression')}>
          {exerciseProgression.map(prog => (
            <ProgressionRow key={prog.name} progression={prog} />
          ))}
        </SectionCard>
      )}

      <SectionCard title={t('stats.topExercises')}>
        {topExercises.map((ex, i) => (
          <ExerciseRow key={ex.name} exercise={ex} rank={i + 1} />
        ))}
      </SectionCard>
    </>
  );
};
