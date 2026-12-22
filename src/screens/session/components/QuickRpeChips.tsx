import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { palette } from '../../../theme';
import { formatRpe, HARD_RPE_CHIPS, QuickRating, quickRpeOptions, ratingForFeel, usesCoarseRating } from '../quickRpe';

export interface QuickRpeChipsProps {
  targetRpe: number | undefined;
  /** Rate the set and tick it, in one touch. */
  onLog: (rating: QuickRating) => void;
}

/**
 * The rating AND the tick under the next set, one touch, no keyboard. Heavy sets get
 * "Done @ 7.5 · 8 · 8.5 · 9 · 9.5" with the target outlined; light sets get
 * "Easy · As planned · Hard", and "Hard" opens the numbers (quickRpe.ts). Nothing is
 * ever selected for the athlete — see quickRpe.ts for why.
 */
export const QuickRpeChips: React.FC<QuickRpeChipsProps> = ({ targetRpe, onLog }) => {
  const { t } = useTranslation();
  const [hardOpen, setHardOpen] = useState(false);

  if (usesCoarseRating(targetRpe) && !hardOpen) {
    return (
      <View style={styles.row}>
        <Text style={styles.label}>{t('activeWorkout.quickFeelLabel', { defaultValue: 'Felt' })}</Text>
        <Chip text={t('activeWorkout.quickFeelEasy', { defaultValue: 'Easy' })} onPress={() => onLog(ratingForFeel('easy', targetRpe))} />
        <Chip text={t('activeWorkout.quickFeelPlanned', { defaultValue: 'As planned' })} highlighted onPress={() => onLog(ratingForFeel('planned', targetRpe))} />
        <Chip text={t('activeWorkout.quickFeelHard', { defaultValue: 'Hard…' })} onPress={() => setHardOpen(true)} />
      </View>
    );
  }

  const options = hardOpen ? HARD_RPE_CHIPS : quickRpeOptions(targetRpe);
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{t('activeWorkout.quickRpeLabel', { defaultValue: 'Done @ RPE' })}</Text>
      {options.map((rpe) => {
        const text = formatRpe(rpe);
        return (
          <Chip
            key={text}
            text={text}
            highlighted={!hardOpen && targetRpe != null && rpe === targetRpe}
            onPress={() => onLog({ rpe: text })}
            a11y={t('activeWorkout.quickRpeA11y', { rpe: text, defaultValue: 'Log this set at RPE {{rpe}}' })}
          />
        );
      })}
    </View>
  );
};

const Chip: React.FC<{ text: string; onPress: () => void; highlighted?: boolean; a11y?: string }> = ({ text, onPress, highlighted, a11y }) => (
  <TouchableOpacity
    style={[styles.chip, highlighted && styles.chipTarget]}
    onPress={onPress}
    hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
    accessibilityRole="button"
    accessibilityLabel={a11y ?? text}
  >
    <Text style={[styles.chipText, highlighted && styles.chipTextTarget]} numberOfLines={1}>{text}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingTop: 2, paddingBottom: 8 },
  label: { fontSize: 11, fontWeight: '700', color: palette.gray[400], marginRight: 2 },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: palette.gray[700],
    borderWidth: 1,
    borderColor: palette.gray[700],
  },
  chipTarget: { borderColor: palette.brand[500] },
  chipText: { fontSize: 13, fontWeight: '700', color: palette.gray[200] },
  chipTextTarget: { color: palette.brand[300] },
});
