import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Fire } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { FatigueGate } from './useWorkoutGeneration';
import { styles } from './startSession.styles';

type Props = {
  gate: FatigueGate | null;
  taperBusy: boolean;
  onAccept: () => void;
  onDismiss: () => void;
  onClose: () => void;
};

/**
 * Readiness gate — reactive fatigue alarm awaiting the athlete's call.
 * HIGH: accept = full recovery deload. ELEVATED: accept = apply the volume trim
 * (plain generation — the fatigue context trims it); dismiss = "I feel fine", which
 * cancels the trim server-side. When a max attempt is close enough that the
 * deload/trim answer is the wrong one, the gate offers the taper instead (volume
 * down, intensity held, attempt deferred).
 */
export const FatigueGateModal: React.FC<Props> = ({ gate, taperBusy, onAccept, onDismiss, onClose }) => {
  const { t } = useTranslation();
  // A peak is close: the gate swaps its deload/trim wording for the taper offer.
  const isTaperGate = gate?.recommendation?.action === 'taper';

  return (
    <Modal visible={gate !== null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.gateOverlay}>
        <View style={styles.gateCard}>
          <View style={styles.gateIcon}><Fire size={28} color={gate?.level === 'high' ? palette.brand[500] : palette.warning[400]} weight="fill" /></View>
          <Text style={styles.gateTitle}>
            {isTaperGate
              ? gate!.recommendation!.headline
              : gate?.level === 'high'
                ? t('session.fatigueGate.title')
                : t('session.fatigueGate.elevatedTitle', { defaultValue: 'Fatigue is building' })}
          </Text>
          <Text style={styles.gateSubtitle}>
            {isTaperGate
              ? gate!.recommendation!.detail
              : gate?.level === 'high'
                ? t('session.fatigueGate.subtitle')
                : t('session.fatigueGate.elevatedSubtitle', { defaultValue: 'Your coach wants to trim a few sets today to protect recovery. Your call:' })}
          </Text>
          <View style={styles.gateReasons}>
            {(gate?.reasons ?? []).map((r, i) => (
              <View key={i} style={styles.gateReasonRow}>
                <Text style={styles.gateBullet}>•</Text>
                <Text style={styles.gateReasonText}>{r}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.gateQuestion}>
            {isTaperGate
              ? t('session.fatigueGate.taperQuestion', { defaultValue: 'Taper into the attempt, or run today as planned?' })
              : gate?.level === 'high'
                ? t('session.fatigueGate.question')
                : t('session.fatigueGate.elevatedQuestion', { defaultValue: 'Trim today’s session, or run it in full?' })}
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.gateAcceptBtn}
            disabled={taperBusy}
            onPress={onAccept}
          >
            {taperBusy ? <ActivityIndicator color={palette.white} /> : (
              <Text style={styles.gateAcceptText}>
                {isTaperGate
                  ? t('session.fatigueGate.taperAccept', { defaultValue: 'Taper — keep the peak' })
                  : gate?.level === 'high'
                    ? t('session.fatigueGate.accept')
                    : t('session.fatigueGate.elevatedAccept', { defaultValue: 'Trim it — protect recovery' })}
              </Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" style={styles.gateDismissBtn} disabled={taperBusy} onPress={onDismiss}>
            <Text style={styles.gateDismissText}>
              {isTaperGate
                ? t('session.fatigueGate.taperDismiss', { defaultValue: 'I feel fine — train as planned' })
                : gate?.level === 'high'
                  ? t('session.fatigueGate.dismiss')
                  : t('session.fatigueGate.elevatedDismiss', { defaultValue: 'I feel fine — full session' })}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
