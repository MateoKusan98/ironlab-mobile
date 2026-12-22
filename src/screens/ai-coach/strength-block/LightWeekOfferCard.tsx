import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { palette, alpha } from '../../../theme';
import { aiCoachService, StrengthLift } from '../../../services/ai-coach.service';
import { apiErrorMessage } from '../../../utils/apiError';

/**
 * The engine OFFERING to bring the light week forward (backend light-week-now.ts): two or
 * more lifts ran over their ceiling twice last week. Evidence may bring a deload earlier,
 * never push one back — and only the athlete takes it. Taking it is the same action as
 * the recovery-week button, so there is one way in and one way back (its banner's undo).
 */
export const LightWeekOfferCard: React.FC<{ heldLifts: StrengthLift[]; onTaken: () => void }> = ({ heldLifts, onTaken }) => {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const lifts = heldLifts.map((l) => t(`strengthBlock.lift.${l}`)).join(' & ');

  const take = async () => {
    setBusy(true);
    try {
      const res = await aiCoachService.triggerRecoveryWeek('recovery');
      const date = new Date(`${res.until}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      Alert.alert(t('aiCoach.recovery.recoveryOnTitle'), t('aiCoach.recovery.recoveryOnMsgV2', { date }));
      // The session already published is a hard one; replace it.
      aiCoachService.generatePlan().catch(() => {});
      onTaken();
    } catch (err: unknown) {
      Alert.alert('Error', apiErrorMessage(err, t('aiCoach.recovery.error')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.card}>
      <Text style={s.title}>{t('strengthBlock.offerTitle')}</Text>
      <Text style={s.body}>{t('strengthBlock.offerMsg', { lifts })}</Text>
      <TouchableOpacity style={s.btn} onPress={take} disabled={busy} accessibilityRole="button">
        {busy ? <ActivityIndicator color={palette.black} /> : <Text style={s.btnText}>{t('strengthBlock.offerAction')}</Text>}
      </TouchableOpacity>
    </View>
  );
};

const s = StyleSheet.create({
  card: {
    backgroundColor: alpha(palette.teal[700], 0.18), borderWidth: 1, borderColor: palette.teal[700],
    borderRadius: 16, padding: 16, marginTop: 8,
  },
  title: { color: palette.white, fontSize: 16, fontWeight: '800', marginBottom: 6 },
  body: { color: palette.gray[300], fontSize: 13, lineHeight: 19 },
  btn: { marginTop: 12, backgroundColor: palette.teal[300], borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  btnText: { color: palette.black, fontSize: 14, fontWeight: '800' },
});
