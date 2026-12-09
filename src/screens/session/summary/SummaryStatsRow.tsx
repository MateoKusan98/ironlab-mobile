import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PencilSimple } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { loggedInUnit, unitLabel } from '../../../units/weight';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { summaryStats } from './summaryStats';
import { styles } from './summary.styles';

type Props = { duration: number; stats: ReturnType<typeof summaryStats>; onEditDuration: () => void };

/** Duration (tap to correct it), sets, exercises and volume. */
export const SummaryStatsRow: React.FC<Props> = ({ duration, stats, onEditDuration }) => {
  const { t } = useTranslation();
  const unit = useLiftingUnit();
  return (
    <View style={styles.statsRow}>
      <TouchableOpacity accessibilityRole="button" style={styles.statCard} onPress={onEditDuration} activeOpacity={0.7}>
        <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
          {duration >= 60 ? `${Math.floor(duration / 60)}h ${duration % 60}m` : `${duration}m`}
        </Text>
        <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t('sessionSummary.duration').toUpperCase()}</Text>
        <PencilSimple size={11} weight="bold" color={palette.gray[500]} style={styles.statEditIcon} />
      </TouchableOpacity>
      <View style={styles.statCard}>
        <Text style={styles.statValue}>{stats.totalSets}</Text>
        <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t('sessionSummary.totalSets').toUpperCase()}</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={styles.statValue}>{stats.exercises}</Text>
        <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t('sessionSummary.exercises').toUpperCase()}</Text>
      </View>
      <View style={styles.statCard}>
        <Text style={styles.statValue}>{stats.totalVolume > 0 ? `${Math.round(loggedInUnit(stats.totalVolume, unit) / 1000)}k` : '—'}</Text>
        <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>VOL ({unitLabel(unit)})</Text>
      </View>
    </View>
  );
};
