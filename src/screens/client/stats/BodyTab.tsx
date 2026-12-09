import React from 'react';
import { View, Text } from 'react-native';
import type { AthleteStats } from '../../../services/session.service';
import { Barbell, Scales, ArrowRight } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { useTranslation } from 'react-i18next';
import { formatDate } from '../../../i18n/dateFormat';
import { useDateLocale } from '../../../i18n/useDateLocale';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { MUSCLE_COLORS } from './statsMeta';
import { SectionCard } from './StatsCards';
import { MuscleGroupBar, BodyCompMiniChart } from './StatsCharts';
import { LandmarkRow } from './StatsRows';
import { styles } from './stats.styles';

/** Where the volume lands (muscle landmarks and distribution) and body composition. */
export const BodyTab: React.FC<{ stats: AthleteStats }> = ({ stats }) => {
  const { t } = useTranslation();
  const locale = useDateLocale();
  const { muscleGroups, muscleLandmarks, topExercises, bodyComposition, bodyweight } = stats;
  const totalSets = topExercises.reduce((s, e) => s + e.totalSets, 0);

  return (
    <>
      {muscleLandmarks.length > 0 && (
        <SectionCard title={t('stats.weeklySetsLandmarks')} accentColor={palette.success[500]} subtitle={t('stats.landmarksSub')}>
          {muscleLandmarks.map(lm => <LandmarkRow key={lm.name} lm={lm} />)}
        </SectionCard>
      )}

      <SectionCard title={t('stats.muscleDistribution')} accentColor={palette.info[500]}>
        {muscleGroups.map(group => <MuscleGroupBar key={group.name} {...group} />)}
      </SectionCard>

      <SectionCard title={t('stats.setsPerMuscle')}>
        {muscleGroups.map(group => {
          const color = MUSCLE_COLORS[group.name] ?? palette.brand[500];
          const pct = totalSets > 0 ? Math.round((group.sets / totalSets) * 100) : 0;
          return (
            <View key={group.name} style={styles.muscleRow}>
              <View style={styles.muscleHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={[styles.muscleColorDot, { backgroundColor: color }]} />
                  <Text style={styles.muscleName}>{group.name}</Text>
                </View>
                <Text style={styles.muscleDetail}>{group.sets} sets ({pct}%)</Text>
              </View>
              <View style={styles.muscleBarBg}>
                <View style={[styles.muscleBarFill, { width: `${pct}%`, backgroundColor: color }]} />
              </View>
            </View>
          );
        })}
      </SectionCard>

      {bodyComposition.series.length >= 2 && (
        <SectionCard title={t('stats.bodyComposition')} accentColor={palette.cyan[500]}>
          {bodyComposition.latest?.bodyFatPercentage != null && (
            <View style={styles.bcBlock}>
              <View style={styles.bcHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Scales size={16} weight="regular" color={palette.cyan[500]} />
                  <Text style={styles.bcLabel}>{t('stats.bodyFat')}</Text>
                </View>
                <Text style={styles.bcVal}>{bodyComposition.latest.bodyFatPercentage}%</Text>
              </View>
              <BodyCompMiniChart series={bodyComposition.series} pick={p => p.bodyFatPercentage} color={palette.cyan[500]} />
            </View>
          )}
          {bodyComposition.latest?.muscleMassKg != null && (
            <View style={styles.bcBlock}>
              <View style={styles.bcHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Barbell size={16} weight="regular" color={palette.success[500]} />
                  <Text style={styles.bcLabel}>{t('stats.muscleMass')}</Text>
                </View>
                <Text style={styles.bcVal}>{bodyComposition.latest.muscleMassKg}kg</Text>
              </View>
              <BodyCompMiniChart series={bodyComposition.series} pick={p => p.muscleMassKg} color={palette.success[500]} />
            </View>
          )}
        </SectionCard>
      )}

      {bodyweight.length > 1 && (
        <SectionCard title={t('stats.bodyweidghtTrend')}>
          <View style={styles.bwRow}>
            <View style={styles.bwStat}>
              <Text style={styles.bwVal}>{bodyweight[0].weight}kg</Text>
              <Text style={styles.bwLabel}>{t('stats.firstLogged')}</Text>
              <Text style={styles.bwDate}>{formatDate(bodyweight[0].date, locale, 'monthYear')}</Text>
            </View>
            <InlineIcon icon={ArrowRight} style={[styles.bwArrow, { color: bodyweight[bodyweight.length - 1].weight <= bodyweight[0].weight ? palette.success[500] : palette.warning[500] }]} />
            <View style={styles.bwStat}>
              <Text style={styles.bwVal}>{bodyweight[bodyweight.length - 1].weight}kg</Text>
              <Text style={styles.bwLabel}>{t('stats.latest')}</Text>
              <Text style={styles.bwDate}>{formatDate(bodyweight[bodyweight.length - 1].date, locale, 'monthYear')}</Text>
            </View>
          </View>
          <View style={styles.bwMiniChart}>
            {bodyweight.slice(-20).map((bw, i) => {
              const minW = Math.min(...bodyweight.map(b => b.weight));
              const maxW = Math.max(...bodyweight.map(b => b.weight));
              const range = maxW - minW || 1;
              const h = Math.max(((bw.weight - minW) / range) * 50, 4);
              return <View key={i} style={[styles.bwBar, { height: h }]} />;
            })}
          </View>
        </SectionCard>
      )}
    </>
  );
};
