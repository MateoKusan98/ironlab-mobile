import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet, DimensionValue } from 'react-native';
import { Trophy } from 'phosphor-react-native';
import { useAuthStore } from '../../../stores/auth.store';
import { usersService } from '../../../services/users.service';
import { useBadges } from '../../../hooks/useBadges';
import { rankForPoints } from '../../../services/rank';
import { Medallion, TIERS } from '../../../components/ui/Medallion';
import { theme, palette } from '../../../theme';
import { cardStyles } from './profileCard.styles';
import { ToggleRow } from './ToggleRow';

/** Optimistic toggle for whether the rank tier shows on the public profile; rolls back on failure. */
function useRankBadgeVisibility() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [visible, setVisible] = useState(user?.showRankBadge !== false);

  const toggle = async (value: boolean) => {
    setVisible(value);
    try {
      const updated = await usersService.updateProfile({ showRankBadge: value });
      await setUser(updated);
    } catch {
      setVisible(!value);
      Alert.alert('Error', 'Could not update setting. Please try again.');
    }
  };

  return { visible, toggle };
}

const RankCard: React.FC<{ onPress: () => void }> = ({ onPress }) => {
  const { data: badgeData } = useBadges();
  const achievementPoints = badgeData?.achievementPoints ?? 0;
  const rank = rankForPoints(achievementPoints);
  const glow = TIERS[rank.tier].glow;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      style={[styles.rankCard, { borderColor: glow + '55' }]}
      activeOpacity={0.85}
      onPress={onPress}
    >
      <View style={[styles.rankGlow, { backgroundColor: glow + '22' }]} />
      <Medallion tier={rank.tier} size={84} />
      <View style={styles.rankInfo}>
        <Text style={[styles.rankTierLabel, { color: glow }]}>
          {TIERS[rank.tier].label}
        </Text>
        <Text style={styles.rankPoints}>{achievementPoints.toLocaleString()} pts</Text>
        {rank.next ? (
          <>
            <View style={styles.rankTrack}>
              <View
                style={[
                  styles.rankFill,
                  { width: `${rank.progress * 100}%` as DimensionValue, backgroundColor: glow },
                ]}
              />
            </View>
            <Text style={styles.rankSub}>
              {rank.pointsToNext!.toLocaleString()} pts to {TIERS[rank.next.tier].label}
            </Text>
          </>
        ) : (
          <Text style={styles.rankSub}>Top rank reached</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

/** The rank tier card (when shown) and the setting that hides it. */
export const RankSection: React.FC<{ onOpenBadges: () => void }> = ({ onOpenBadges }) => {
  const { visible, toggle } = useRankBadgeVisibility();

  return (
    <>
      {visible && <RankCard onPress={onOpenBadges} />}
      <View style={cardStyles.section}>
        <Text style={cardStyles.sectionLabel}>PROFILE BADGE</Text>
        <Text style={cardStyles.sectionSub}>
          Your rank tier is earned from achievement points — workouts, PRs, streaks and nutrition all count.
        </Text>
        <ToggleRow
          icon={Trophy}
          iconWeight="fill"
          title="Show rank on profile"
          sub="Hide your tier badge if you'd rather keep it private"
          value={visible}
          onValueChange={toggle}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  rankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  rankGlow: {
    position: 'absolute',
    left: -50,
    top: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  rankInfo: { flex: 1 },
  rankTierLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1.6 },
  rankPoints: { fontSize: 22, fontWeight: '900', color: theme.colors.text, marginTop: 2, marginBottom: 8 },
  rankTrack: { height: 7, borderRadius: 4, backgroundColor: theme.glass.fillStrong, overflow: 'hidden', marginBottom: 6 },
  rankFill: { height: '100%', borderRadius: 4 },
  rankSub: { fontSize: 11, color: palette.gray[400] },
});
