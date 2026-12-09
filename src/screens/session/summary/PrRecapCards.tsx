import React from 'react';
import { View, Text } from 'react-native';
import { Trophy } from 'phosphor-react-native';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { useExerciseName } from '../../../hooks/useExerciseName';
import { formatGain, formatWeight } from '../../../units/weight';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { palette } from '../../../theme';
import { styles } from './summary.styles';

type SessionPrs = NonNullable<RootStackParamList['SessionSummary']['prs']>;

/**
 * PR recap — true PRs (crossed 1RM) get the gold card; mini PRs (rep-count records)
 * get a quieter one below.
 */
export const PrRecapCards: React.FC<{ prs: SessionPrs | undefined }> = ({ prs }) => {
  const { exName } = useExerciseName();
  const unit = useLiftingUnit();
  return (
    <>
      {prs && prs.some((pr) => pr.tier === 'pr') && (
        <View style={styles.prCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><Trophy size={18} weight="fill" color={palette.brand[400]} /><Text style={styles.prCardTitle}>Personal Records Broken!</Text></View>
          {prs.filter((pr) => pr.tier === 'pr').map((pr, i) => {
            const newE1rm = pr.e1rm ?? pr.value;
            return (
              <View key={i} style={styles.prRow}>
                <View style={styles.prRowLeft}>
                  <Text style={styles.prExercise}>{exName(pr.exerciseName)}</Text>
                  <Text style={styles.prLabel}>{pr.label}</Text>
                </View>
                <View style={styles.prRowRight}>
                  <Text style={styles.prValue}>{formatWeight(newE1rm, unit)}</Text>
                  <Text style={styles.prDelta}>
                    {pr.prevE1rm ? `+${formatGain(newE1rm, pr.prevE1rm, unit)} from ${formatWeight(pr.prevE1rm, unit)}` : 'First ever!'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {prs && prs.some((pr) => pr.tier === 'mini') && (
        <View style={styles.miniPrCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><Trophy size={16} weight="regular" color={palette.gray[300]} /><Text style={styles.miniPrCardTitle}>Mini PRs</Text></View>
          {prs.filter((pr) => pr.tier === 'mini').map((pr, i) => (
            <View key={i} style={styles.prRow}>
              <View style={styles.prRowLeft}>
                <Text style={styles.miniPrExercise}>{exName(pr.exerciseName)}</Text>
                <Text style={styles.miniPrLabel}>{pr.label}</Text>
              </View>
              <View style={styles.prRowRight}>
                <Text style={styles.miniPrValue}>{formatWeight(pr.value, unit)}</Text>
                <Text style={styles.miniPrDelta}>
                  {pr.previous ? `+${formatGain(pr.value, pr.previous, unit)} from ${formatWeight(pr.previous, unit)}` : 'First ever!'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </>
  );
};
