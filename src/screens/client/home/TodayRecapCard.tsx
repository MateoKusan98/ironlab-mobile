import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Barbell, ChartLineUp, Lightning, Heartbeat } from 'phosphor-react-native';
import { Card } from '../../../components/ui';
import { TodaySummary } from '../../../services/session.service';
import { formatNumber, formatVolume, formatWeight, loggedInUnit } from '../../../units/weight';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { theme, palette, alpha } from '../../../theme';
import { homeCardStyles } from './homeCard.styles';

const CARDIO_LABELS: Record<string, string> = {
  running: 'Running', cycling: 'Cycling', swimming: 'Swimming',
  rowing: 'Rowing', hiit: 'HIIT', stairmaster: 'Stairmaster',
  elliptical: 'Elliptical', jump_rope: 'Jump Rope', other: 'Cardio',
};
const cardioLabel = (type: string) => CARDIO_LABELS[type] ?? type;

type Strength = NonNullable<TodaySummary['strength']>;

const StrengthRecap: React.FC<{ strength: Strength }> = ({ strength }) => {
  const unit = useLiftingUnit();
  return (
    <>
      <View style={styles.recapSectionRow}>
        <Barbell size={13} weight="bold" color={palette.gray[500]} />
        <Text style={styles.recapSectionLabel}>STRENGTH</Text>
        <Text style={styles.recapSectionMeta}>
          {formatVolume(strength.totalVolumeKg, unit)}
          {strength.durationMinutes ? `  ·  ${strength.durationMinutes} min` : ''}
        </Text>
      </View>
      {strength.exercises.map((ex) => (
        <View key={ex.name} style={styles.exerciseRow}>
          <Text style={styles.exerciseName} numberOfLines={1}>{ex.name}</Text>
          <Text style={styles.exerciseSet}>{formatWeight(ex.bestWeight, unit)} × {ex.bestReps}</Text>
          {ex.deltaKg !== null ? (
            <Text style={[
              styles.exerciseDelta,
              ex.deltaKg > 0 ? styles.deltaUp : ex.deltaKg < 0 ? styles.deltaDown : styles.deltaFlat,
            ]}>
              {ex.deltaKg > 0 ? `↑ +${formatNumber(loggedInUnit(ex.deltaKg, unit))}` : ex.deltaKg < 0 ? `↓ ${formatNumber(loggedInUnit(ex.deltaKg, unit))}` : '→'}
            </Text>
          ) : (
            <Text style={styles.deltaNew}>new</Text>
          )}
          {ex.isPR && <Lightning size={11} weight="fill" color={palette.warning[400]} style={styles.prIcon} />}
        </View>
      ))}
    </>
  );
};

/** What was logged today — strength (with change vs. last time) and cardio. Null when nothing was. */
export const TodayRecapCard: React.FC<{ summary: TodaySummary | null }> = ({ summary }) => {
  const strength = summary?.strength;
  const cardio = summary?.cardio ?? [];
  if (!strength && cardio.length === 0) return null;
  const prsCount = strength?.prsCount ?? 0;

  return (
    <Card style={homeCardStyles.cardSpacing}>
      <View style={homeCardStyles.cardHeader}>
        <ChartLineUp size={22} weight="bold" color={palette.brand[400]} />
        <Text style={homeCardStyles.cardTitle}>Today's Recap</Text>
        {prsCount > 0 && (
          <View style={styles.prBadge}>
            <Lightning size={10} weight="fill" color={palette.warning[400]} />
            <Text style={styles.prBadgeText}>
              {prsCount} PR{prsCount > 1 ? 's' : ''}
            </Text>
          </View>
        )}
      </View>

      {strength && <StrengthRecap strength={strength} />}

      {cardio.map((c, i) => (
        <View key={i} style={[styles.cardioRow, strength ? styles.cardioRowTop : undefined]}>
          <Heartbeat size={13} weight="bold" color={palette.gray[500]} />
          <Text style={styles.cardioType}>{cardioLabel(c.cardioType)}</Text>
          <Text style={styles.cardioMeta}>
            {[
              c.durationMinutes ? `${c.durationMinutes} min` : null,
              c.distanceKm ? `${c.distanceKm} km` : null,
              c.caloriesBurned ? `${c.caloriesBurned} kcal` : null,
            ].filter(Boolean).join('  ·  ')}
          </Text>
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({
  prBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: alpha(palette.warning[900], 0.251),
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: palette.warning[700],
  },
  prBadgeText: { fontSize: 10, fontWeight: '800', color: palette.warning[400], letterSpacing: 0.3 },

  recapSectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 8,
    marginTop: 2,
  },
  recapSectionLabel: { fontSize: 10, fontWeight: '800', color: palette.gray[500], letterSpacing: 0.8, flex: 1 },
  recapSectionMeta: { fontSize: 11, color: palette.gray[500] },

  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    gap: 8,
  },
  exerciseName: { flex: 1, fontSize: 13, fontWeight: '600', color: theme.colors.text },
  exerciseSet: { fontSize: 13, color: palette.gray[300], minWidth: 80, textAlign: 'right' },
  exerciseDelta: { fontSize: 12, fontWeight: '700', minWidth: 58, textAlign: 'right' },
  deltaUp: { color: palette.success[400] },
  deltaDown: { color: palette.error[400] },
  deltaFlat: { color: palette.gray[500] },
  deltaNew: { fontSize: 11, fontWeight: '700', color: palette.brand[400], minWidth: 58, textAlign: 'right' },
  prIcon: { marginLeft: 3 },

  cardioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  cardioRowTop: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  cardioType: { fontSize: 13, fontWeight: '600', color: theme.colors.text },
  cardioMeta: { flex: 1, fontSize: 12, color: palette.gray[400], textAlign: 'right' },
});
