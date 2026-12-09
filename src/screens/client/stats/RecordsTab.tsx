import React from 'react';
import { View, Text } from 'react-native';
import type { AthleteStats } from '../../../services/session.service';
import { Fire, Lightning, Barbell, Trophy } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { formatVolume } from '../../../units/weight';
import { useTranslation } from 'react-i18next';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { fmtNum } from './statsMeta';
import { SectionCard, HeroStat } from './StatsCards';
import { PRRow, RepMaxTable } from './StatsRows';
import { styles } from './stats.styles';

/** PRs, rep maxes and lifetime milestones. */
export const RecordsTab: React.FC<{ stats: AthleteStats }> = ({ stats }) => {
  const unit = useLiftingUnit();
  const { t } = useTranslation();
  const { overview, records, milestones } = stats;
  const truePRs = records.recentPRs.filter(p => p.tier === 'pr');
  const miniPRs = records.recentPRs.filter(p => p.tier === 'mini');

  return (
    <>
      <View style={styles.heroGrid}>
        <HeroStat label={t('stats.totalPRs')} value={records.truePrCount} accent />
        <HeroStat label={t('stats.miniPRs')} value={records.miniPrCount} />
        <HeroStat label={t('stats.prsThisMonth')} value={overview.truePrsThisMonth} />
        <HeroStat label={t('stats.miniThisMonth')} value={overview.miniPrsThisMonth} />
      </View>

      {truePRs.length > 0 && (
        <SectionCard title={t('stats.recentPRs')} accentColor={palette.yellow[500]}>
          {truePRs.map((pr, i) => <PRRow key={`pr-${i}`} pr={pr} />)}
        </SectionCard>
      )}

      {miniPRs.length > 0 && (
        <SectionCard title={t('stats.recentMiniPRs')}>
          {miniPRs.map((pr, i) => <PRRow key={`mini-${i}`} pr={pr} />)}
        </SectionCard>
      )}

      {records.repMaxRecords.length > 0 && (
        <SectionCard title={t('stats.repMaxes')} subtitle={t('stats.repMaxesSub')}>
          {records.repMaxRecords.map(r => <RepMaxTable key={r.exerciseName} record={r} />)}
        </SectionCard>
      )}

      <SectionCard title={t('stats.milestones')}>
        {([
          { key: 'volume', icon: <Barbell size={18} weight="fill" color={palette.brand[400]} />, label: t('stats.weightMoved'), value: formatVolume(milestones.volume.value, unit), next: milestones.volume.next ? formatVolume(milestones.volume.next, unit) : null },
          { key: 'sessions', icon: <Fire size={18} weight="fill" color={palette.error[500]} />, label: t('stats.sessions'), value: fmtNum(milestones.sessions.value), next: milestones.sessions.next ? fmtNum(milestones.sessions.next) : null },
          { key: 'reps', icon: <Lightning size={18} weight="fill" color={palette.yellow[500]} />, label: t('stats.totalReps'), value: fmtNum(milestones.reps.value), next: milestones.reps.next ? fmtNum(milestones.reps.next) : null },
          { key: 'prs', icon: <Trophy size={18} weight="fill" color={palette.yellow[500]} />, label: t('stats.totalPRs'), value: fmtNum(milestones.prs.value), next: milestones.prs.next ? fmtNum(milestones.prs.next) : null },
        ]).map(m => (
          <View key={m.key} style={styles.mileRow}>
            <View style={styles.mileIcon}>{m.icon}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.mileLabel}>{m.label}</Text>
              {m.next && <Text style={styles.mileNext}>{t('stats.nextMilestone', { target: m.next })}</Text>}
            </View>
            <Text style={styles.mileVal}>{m.value}</Text>
          </View>
        ))}
      </SectionCard>
    </>
  );
};
