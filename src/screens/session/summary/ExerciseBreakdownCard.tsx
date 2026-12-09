import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from '../../../components/ui';
import { WorkoutSession } from '../../../services/session.service';
import { useExerciseName } from '../../../hooks/useExerciseName';
import { formatWeight } from '../../../units/weight';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { topSetByVolume } from './summaryStats';
import { styles } from './summary.styles';

/** Per exercise: completed sets and the top set. Null when nothing was logged. */
export const ExerciseBreakdownCard: React.FC<{ session: WorkoutSession | null }> = ({ session }) => {
  const { t } = useTranslation();
  const { exName } = useExerciseName();
  const unit = useLiftingUnit();
  const exerciseNames = session ? [...new Set(session.sets.map((s) => s.exerciseName))] : [];
  if (exerciseNames.length === 0) return null;
  return (
    <Card style={styles.cardSpacing}>
      <Text style={styles.cardLabel}>{t('sessionSummary.exercises').toUpperCase()}</Text>
      {exerciseNames.map((name) => {
        const exSets = session!.sets.filter((s) => s.exerciseName === name && s.isCompleted);
        const topSet = topSetByVolume(exSets);
        return (
          <View key={name} style={styles.exRow}>
            <Text style={styles.exName}>{exName(name)}</Text>
            <Text style={styles.exDetail}>
              {exSets.length} sets
              {topSet?.weightUsed ? ` · Top: ${formatWeight(topSet.weightUsed, unit)} × ${topSet.repsCompleted}` : ''}
              {topSet?.rpe ? ` @ RPE ${topSet.rpe}` : ''}
            </Text>
          </View>
        );
      })}
    </Card>
  );
};
