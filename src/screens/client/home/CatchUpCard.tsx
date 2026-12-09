import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette, alpha } from '../../../theme';
import { HomePlan } from './useHomeDashboard';
import { dayLabel } from './dayLabel';

type Props = {
  missed: NonNullable<HomePlan['missedSession']>;
  /** Server's call (48h-spacing rule); the recommended answer gets the primary button. */
  recommendation: HomePlan['catchUpRecommendation'];
  onMakeUp: () => void;
  onSkip: () => void;
};

/** A scheduled day earlier this week went unlogged: offer to make it up or skip it. */
export const CatchUpCard: React.FC<Props> = ({ missed, recommendation, onMakeUp, onSkip }) => {
  const { t } = useTranslation();
  const skipRecommended = recommendation === 'skip';

  return (
    <View style={styles.catchUpCard}>
      <Text style={styles.catchUpLabel}>{t('home.catchUp.label', { defaultValue: 'MISSED SESSION' })}</Text>
      <Text style={styles.catchUpTitle}>
        {t('home.catchUp.title', {
          defaultValue: 'You missed {{day}} ({{lifts}})',
          day: dayLabel(missed.day),
          lifts: missed.lifts.length ? missed.lifts.join(' + ') : t('home.catchUp.accessory', { defaultValue: 'accessory work' }),
        })}
      </Text>
      <Text style={styles.catchUpSub}>
        {skipRecommended
          ? t('home.catchUp.skipHint', { defaultValue: "Heads up — it's too close to your next session, so skipping is the safer call." })
          : t('home.catchUp.makeUpHint', { defaultValue: "It won't clash with your next session — a good one to make up." })}
      </Text>
      <View style={styles.catchUpActions}>
        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.catchUpBtn, skipRecommended ? styles.catchUpBtnGhost : styles.catchUpBtnPrimary]}
          onPress={onMakeUp}
        >
          <Text style={skipRecommended ? styles.catchUpBtnGhostText : styles.catchUpBtnPrimaryText}>
            {t('home.catchUp.doToday', { defaultValue: "Do it today" })}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.catchUpBtn, skipRecommended ? styles.catchUpBtnPrimary : styles.catchUpBtnGhost]}
          onPress={onSkip}
        >
          <Text style={skipRecommended ? styles.catchUpBtnPrimaryText : styles.catchUpBtnGhostText}>
            {t('home.catchUp.skip', { defaultValue: 'Skip it' })}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  catchUpCard: {
    backgroundColor: alpha(palette.warning[500], 0.08),
    borderRadius: theme.card.radius,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: alpha(palette.warning[400], 0.3),
  },
  catchUpLabel: { fontSize: 10, fontWeight: '800', color: palette.warning[400], letterSpacing: 1, marginBottom: 4 },
  catchUpTitle: { fontSize: 15, fontWeight: '700', color: palette.white, marginBottom: 4 },
  catchUpSub: { fontSize: 13, color: palette.gray[300], lineHeight: 19, marginBottom: 14 },
  catchUpActions: { flexDirection: 'row', gap: 10 },
  catchUpBtn: { flex: 1, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  catchUpBtnPrimary: { backgroundColor: palette.brand[600] },
  catchUpBtnPrimaryText: { fontSize: 13, fontWeight: '700', color: palette.white },
  catchUpBtnGhost: { backgroundColor: theme.glass.fillStrong, borderWidth: 1, borderColor: theme.glass.border },
  catchUpBtnGhostText: { fontSize: 13, fontWeight: '700', color: palette.gray[300] },
});
