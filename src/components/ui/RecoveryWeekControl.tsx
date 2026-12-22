import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Lifebuoy, ArrowRight } from 'phosphor-react-native';
import { theme, palette, alpha } from '../../theme';
import { aiCoachService, RecoveryWeekStatus } from '../../services/ai-coach.service';

import { Card } from '../../components/ui';
import { apiErrorMessage } from '../../utils/apiError';
import { useOnStrengthV2 } from '../../screens/ai-coach/strength-block/useOnStrengthV2';

type WindowMode = 'recovery' | 'vacation' | 'taper';

// ─── Recovery / Vacation / Taper Modal ────────────────────────────────────────

export const RecoveryModal: React.FC<{
  visible: boolean;
  busy: boolean;
  onConfirm: (mode: WindowMode) => void;
  onClose: () => void;
  /**
   * On the block program both buttons bring the light week forward and a fresh block
   * follows; there is no week to replay and no taper to ask for — the meet week is one.
   */
  onV2?: boolean;
}> = ({ visible, busy, onConfirm, onClose, onV2 = false }) => {
  const { t } = useTranslation();
  const v2 = (key: string) => (onV2 ? `${key}V2` : key);
  const [choice, setChoice] = useState<WindowMode | null>(null);

  useEffect(() => {
    if (visible) setChoice(null);
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={m.container}>
        <View style={m.header}>
          <Text style={m.title}>🛟 {t('aiCoach.recovery.title')}</Text>
          <TouchableOpacity
            onPress={onClose}
            style={m.closeBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.close', { defaultValue: 'Close' })}
          >
            <Text style={m.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <Text style={m.intro}>{t(v2('aiCoach.recovery.intro'))}</Text>

          <TouchableOpacity
            accessibilityRole="button"
            style={[m.optionCard, choice === 'recovery' && m.optionCardActive]}
            onPress={() => setChoice('recovery')}
          >
            <View style={m.optionTop}>
              <Text style={m.optionEmoji}>🛟</Text>
              <Text style={[m.optionTitle, choice === 'recovery' && m.optionTitleActive]}>
                {t('aiCoach.recovery.recoveryTitle')}
              </Text>
              {choice === 'recovery' && <Text style={m.optionCheck}>✓</Text>}
            </View>
            <Text style={m.optionDesc}>{t(v2('aiCoach.recovery.recoveryDesc'))}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            style={[m.optionCard, choice === 'vacation' && m.optionCardActive]}
            onPress={() => setChoice('vacation')}
          >
            <View style={m.optionTop}>
              <Text style={m.optionEmoji}>🏖️</Text>
              <Text style={[m.optionTitle, choice === 'vacation' && m.optionTitleActive]}>
                {t('aiCoach.recovery.vacationTitle')}
              </Text>
              {choice === 'vacation' && <Text style={m.optionCheck}>✓</Text>}
            </View>
            <Text style={m.optionDesc}>{t(v2('aiCoach.recovery.vacationDesc'))}</Text>
          </TouchableOpacity>

          {!onV2 && <TouchableOpacity
            accessibilityRole="button"
            style={[m.optionCard, choice === 'taper' && m.optionCardActive]}
            onPress={() => setChoice('taper')}
          >
            <View style={m.optionTop}>
              <Text style={m.optionEmoji}>🎯</Text>
              <Text style={[m.optionTitle, choice === 'taper' && m.optionTitleActive]}>
                {t('aiCoach.recovery.taperTitle')}
              </Text>
              {choice === 'taper' && <Text style={m.optionCheck}>✓</Text>}
            </View>
            <Text style={m.optionDesc}>{t('aiCoach.recovery.taperDesc')}</Text>
          </TouchableOpacity>}
        </ScrollView>

        <View style={m.footer}>
          <TouchableOpacity
            accessibilityRole="button"
            style={[m.saveBtn, (!choice || busy) && m.saveBtnDisabled]}
            onPress={() => choice && onConfirm(choice)}
            disabled={!choice || busy}
          >
            {busy
              ? <ActivityIndicator color={palette.white} />
              : <Text style={m.saveBtnText}>{t('aiCoach.recovery.confirm')}</Text>}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

// ─── Active-window banner ─────────────────────────────────────────────────────

export const RecoveryBanner: React.FC<{
  status: RecoveryWeekStatus;
  onEnd: () => void;
  rounded?: boolean;
}> = ({ status, onEnd, rounded }) => {
  const { t } = useTranslation();
  const dateStr = new Date(`${status.until}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const isVacation = status.mode === 'vacation';
  const isTaper = status.mode === 'taper';
  // Only recovery labels a resuming week — a vacation has no week to name, and a
  // taper's "until" date IS the peak day, already spelled out in its own subtitle.
  const weekSuffix = status.resumeWeek != null && !isVacation && !isTaper
    ? t('aiCoach.recovery.resumeWeekSuffix', { week: status.resumeWeek })
    : '';

  const emoji = isVacation ? '🏖️' : isTaper ? '🎯' : '🛟';
  const title = isVacation ? t('aiCoach.recovery.bannerVacation')
    : isTaper ? t('aiCoach.recovery.bannerTaper')
    : t('aiCoach.recovery.bannerRecovery');
  const sub = isVacation ? t('aiCoach.recovery.bannerVacationSub', { date: dateStr })
    : isTaper ? t('aiCoach.recovery.bannerTaperSub', { date: dateStr })
    : t('aiCoach.recovery.bannerRecoverySub', { date: dateStr, week: weekSuffix });

  return (
    <TouchableOpacity
      style={[b.banner, rounded && b.bannerRounded, isTaper && b.bannerTaper]}
      onPress={onEnd}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub}`}
      accessibilityHint={t('aiCoach.recovery.end')}
    >
      <View style={b.left}>
        <Text style={b.emoji}>{emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[b.title, isTaper && b.titleTaper]}>{title}</Text>
          <Text style={b.sub}>{sub}</Text>
        </View>
      </View>
      <Text style={b.end}>{t('aiCoach.recovery.end')}</Text>
    </TouchableOpacity>
  );
};

// ─── Self-contained card (Workouts tab) ───────────────────────────────────────
//
// Fetches its own status on focus, renders either the active-window banner or an
// action card that opens the modal. After a recovery trigger it regenerates the
// plan fire-and-forget so a stale heavy session can't be served; the window is
// active server-side either way.

export const RecoveryWeekCard: React.FC = () => {
  const { t } = useTranslation();
  const onV2 = useOnStrengthV2();
  const [status, setStatus] = useState<RecoveryWeekStatus | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      aiCoachService.getPlan()
        .then((p) => { if (alive) { setStatus(p.recoveryWeek ?? null); setLoaded(true); } })
        .catch(() => { if (alive) setLoaded(true); });
      return () => { alive = false; };
    }, []),
  );

  const handleTrigger = async (mode: WindowMode) => {
    setBusy(true);
    try {
      const res = await aiCoachService.triggerRecoveryWeek(mode);
      setStatus({ mode: res.mode, until: res.until, resumeWeek: res.resumeWeek });
      setModalVisible(false);
      const dateStr = new Date(`${res.until}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      if (mode === 'vacation') {
        Alert.alert(t('aiCoach.recovery.vacationOnTitle'), t(onV2 ? 'aiCoach.recovery.vacationOnMsgV2' : 'aiCoach.recovery.vacationOnMsg', { date: dateStr }));
        // On v2 this week turned light — the card already published must follow it.
        if (onV2) aiCoachService.generatePlan().catch(() => {});
      } else if (mode === 'taper') {
        // The server warns when the fatigue signal is too deep for a taper to fix —
        // surface that verbatim instead of the cheerful confirmation.
        Alert.alert(
          res.fatigueWarning ? t('aiCoach.recovery.taperWarningTitle') : t('aiCoach.recovery.taperOnTitle'),
          res.fatigueWarning ?? t('aiCoach.recovery.taperOnMsg', { date: dateStr }),
        );
        aiCoachService.generatePlan().catch(() => {});
      } else {
        Alert.alert(t('aiCoach.recovery.recoveryOnTitle'), t(onV2 ? 'aiCoach.recovery.recoveryOnMsgV2' : 'aiCoach.recovery.recoveryOnMsg', { date: dateStr }));
        aiCoachService.generatePlan().catch(() => {});
      }
    } catch (err: unknown) {
      Alert.alert('Error', apiErrorMessage(err, t('aiCoach.recovery.error')));
    } finally {
      setBusy(false);
    }
  };

  const handleEnd = () => {
    Alert.alert(t('aiCoach.recovery.endTitle'), t('aiCoach.recovery.endMsg'), [
      { text: t('aiCoach.recovery.keep'), style: 'cancel' },
      {
        text: t('aiCoach.recovery.endConfirm'),
        onPress: async () => {
          try {
            await aiCoachService.cancelRecoveryWeek();
            setStatus(null);
            // v2 undo puts the hard week back — replace the light card already published.
            if (onV2) aiCoachService.generatePlan().catch(() => {});
          } catch {
            Alert.alert('Error', t('aiCoach.recovery.error'));
          }
        },
      },
    ]);
  };

  if (!loaded) return null;

  return (
    <>
      <RecoveryModal
        visible={modalVisible}
        busy={busy}
        onConfirm={handleTrigger}
        onClose={() => setModalVisible(false)}
        onV2={onV2}
      />
      {status ? (
        <RecoveryBanner status={status} onEnd={handleEnd} rounded />
      ) : (
        <Card variant="row" gap={14} borderColor={theme.colors.cardElevated} style={c.cardSpacing} onPress={() => setModalVisible(true)}>
          <View style={c.iconWrap}>
            <Lifebuoy size={22} weight="fill" color={palette.teal[300]} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={c.title}>{t('aiCoach.recovery.cardTitle')}</Text>
            <Text style={c.sub}>{t('aiCoach.recovery.cardSub')}</Text>
          </View>
          <ArrowRight size={18} weight="bold" color={palette.gray[500]} />
        </Card>
      )}
    </>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const m = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: palette.gray[800],
  },
  title: { fontSize: 16, fontWeight: '700', color: palette.white },
  closeBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 18, color: palette.gray[400] },
  intro: { fontSize: 14, color: palette.gray[400], lineHeight: 21, marginBottom: 20 },
  optionCard: {
    borderRadius: 12, borderWidth: 1, borderColor: palette.gray[700],
    padding: 16, marginBottom: 12,
  },
  optionCardActive: { borderColor: palette.brand[500], backgroundColor: theme.surfaceTint.brand },
  optionTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  optionEmoji: { fontSize: 20 },
  optionTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: palette.gray[300] },
  optionTitleActive: { color: palette.white },
  optionCheck: { fontSize: 16, color: palette.brand[500] },
  optionDesc: { fontSize: 13, color: palette.gray[500], lineHeight: 19 },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: palette.gray[800] },
  saveBtn: {
    backgroundColor: palette.brand[600], borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: palette.white },
});

const b = StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: palette.teal[950],
    borderBottomWidth: 1, borderBottomColor: palette.teal[700],
  },
  bannerRounded: {
    borderRadius: 16, borderWidth: 1, borderColor: palette.teal[700],
    paddingVertical: 14, marginBottom: 10,
  },
  // A taper is not a rest window — tint it with the brand accent so it doesn't read
  // as "you're resting" at a glance.
  bannerTaper: { backgroundColor: palette.brand[950], borderColor: palette.brand[700] },
  titleTaper: { color: palette.brand[300] },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  emoji: { fontSize: 18 },
  title: { fontSize: 13, fontWeight: '700', color: palette.teal[300] },
  sub: { fontSize: 11, color: palette.gray[400], marginTop: 1 },
  end: { fontSize: 13, color: palette.gray[500], fontWeight: '600', marginLeft: 8 },
});

const c = StyleSheet.create({
  cardSpacing: { marginBottom: 10 },
  iconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: alpha(palette.teal[700], 0.2),
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 15, fontWeight: '700', color: palette.white, marginBottom: 2 },
  sub: { fontSize: 12, color: palette.gray[400] },
});
