import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { NextSession } from '../../../services/ai-coach.service';
import { useExerciseName } from '../../../hooks/useExerciseName';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { formatWeight } from '../../../units/weight';
import { theme, palette } from '../../../theme';

/**
 * Compact preview of the AI-generated upcoming session — rendered on training days
 * (above Start) and on rest/done days (under "Next session: …"), so the plan produced
 * after each workout is actually visible before StartSession.
 */
export const SessionPreview: React.FC<{ session: NextSession | null | undefined; spaced?: boolean }> = ({ session, spaced = false }) => {
  const { t } = useTranslation();
  const { exName } = useExerciseName();
  const unit = useLiftingUnit();
  const exercises = session?.exercises;
  if (!exercises?.length) return null;

  return (
    <View style={[styles.previewCard, spaced && styles.previewCardSpaced]}>
      {exercises.map((ex, i) => (
        <View key={i} style={[styles.previewRow, i === exercises.length - 1 && styles.previewRowLast]}>
          <Text style={styles.previewExName} numberOfLines={1}>{exName(ex.name)}</Text>
          <Text style={styles.previewExDetail}>
            {ex.sets}×{ex.reps} @ {ex.weight > 0 ? formatWeight(ex.weight, unit, { prescribed: true }) : 'BW'}{ex.weightPerc ? ` · ${ex.weightPerc}% 1RM` : ''}{ex.rpe ? ` · RPE ${ex.rpe}` : ''}
          </Text>
        </View>
      ))}
      {session?.coachsCall ? (
        <View style={styles.previewCoachsCall}>
          <Text style={styles.previewCoachsCallLabel}>{t('session.coachsCall', { defaultValue: "Coach's call" })}</Text>
          <Text style={styles.previewCoachsCallText}>{session.coachsCall}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  previewCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 4,
    alignSelf: 'stretch',
    borderWidth: 1,
    borderColor: theme.glass.border,
  },
  previewCardSpaced: { marginTop: 12 },
  previewRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: theme.glass.border },
  previewRowLast: { borderBottomWidth: 0 },
  previewExName: { fontSize: 14, fontWeight: '700', color: theme.colors.text },
  previewExDetail: { fontSize: 12, color: palette.brand[400], fontWeight: '600', marginTop: 2 },
  previewCoachsCall: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: theme.glass.border },
  previewCoachsCallLabel: { fontSize: 10, fontWeight: '700', color: palette.brand[400], letterSpacing: 1, textTransform: 'uppercase', marginBottom: 5 },
  previewCoachsCallText: { fontSize: 12, lineHeight: 18, color: palette.gray[300] },
});
