import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { useExerciseName } from '../../../hooks/useExerciseName';
import { formatWeight } from '../../../units/weight';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { LoadDerivation } from '../components/LoadDerivation';
import { PlannedExercise } from './parsePlanExercises';
import { styles } from './startSession.styles';

type Props = { ex: PlannedExercise; open: boolean; onToggle: () => void };

/** One prescribed exercise, with its load derivation behind a "Why this weight?" toggle. */
export const PlannedExerciseRow: React.FC<Props> = ({ ex, open, onToggle }) => {
  const { t } = useTranslation();
  const { exName } = useExerciseName();
  const unit = useLiftingUnit();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <View style={styles.planRow}>
      <Text style={styles.planExName}>{exName(ex.name)}</Text>
      <Text style={styles.planExDetail}>
        {ex.sets}×{ex.reps} @ {ex.weight > 0 ? formatWeight(ex.weight, unit, { prescribed: true }) : 'BW'}{ex.weightPerc ? ` · ${ex.weightPerc}% 1RM` : ''}{ex.rpe ? ` · RPE ${ex.rpe}` : ''}
      </Text>
      {ex.cue ? <Text style={styles.planExCue}>"{ex.cue}"</Text> : null}
      {/* The derivation behind the number above, for the movements whose
          load the engine computes. Collapsed by default: an athlete who
          trusts the number should not have to scroll past the proof, and
          one who doesn't should not have to ask anyone for it. */}
      {ex.loadBasis ? (
        <>
          <TouchableOpacity
            onPress={onToggle}
            accessibilityRole="button"
            accessibilityLabel={t('session.whyThisWeightA11y', {
              exercise: exName(ex.name),
              defaultValue: 'Why this weight for {{exercise}}',
            })}
          >
            <Text style={styles.whyBtn}>
              {open
                ? t('session.whyThisWeightHide', { defaultValue: 'Hide' })
                : t('session.whyThisWeight', { defaultValue: 'Why this weight?' })}
            </Text>
          </TouchableOpacity>
          {open ? (
            <LoadDerivation
              basis={ex.loadBasis}
              weight={ex.weight}
              weightPerc={ex.weightPerc}
              onFixMax={() => navigation.navigate('AICoachSettings', { focusSection: 'maxes' })}
            />
          ) : null}
        </>
      ) : null}
    </View>
  );
};
