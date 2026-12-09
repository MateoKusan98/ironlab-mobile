import React from 'react';
import { View, Text } from 'react-native';
import { Check } from 'phosphor-react-native';
import { WorkoutSession } from '../../../services/session.service';
import { projectSessionPoints } from '../../../services/badges.service';
import { palette } from '../../../theme';
import { styles } from './summary.styles';

/** Achievement points earned this session, line by line. */
export const PointsCard: React.FC<{ session: WorkoutSession }> = ({ session }) => {
  const breakdown = projectSessionPoints(session);
  return (
    <View style={styles.pointsCard}>
      <View style={styles.pointsHeader}>
        <View>
          <Text style={styles.pointsLabel}>ACHIEVEMENT POINTS</Text>
          <Text style={styles.pointsSub}>Earned from this workout</Text>
        </View>
        <Text style={styles.pointsValue}>+{breakdown.total}</Text>
      </View>
      <View style={styles.pointsLines}>
        {breakdown.lines.map((line) => (
          <View key={line.label} style={styles.pointsLineRow}>
            <View style={styles.pointsLineLeft}>
              {line.earned ? (
                <Check size={14} weight="bold" color={palette.brand[400]} />
              ) : (
                <View style={styles.pointsDot} />
              )}
              <Text style={[styles.pointsLineLabel, !line.earned && styles.pointsLineMuted]}>
                {line.label}
              </Text>
            </View>
            <Text style={[styles.pointsLinePts, !line.earned && styles.pointsLineMuted]}>
              +{line.points}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};
