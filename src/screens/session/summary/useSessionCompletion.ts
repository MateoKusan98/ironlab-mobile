import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { sessionService } from '../../../services/session.service';
import { aiCoachService, SessionDebrief } from '../../../services/ai-coach.service';
import { useBadgeCelebration } from '../../../contexts/BadgeCelebrationContext';
import { pollDebrief } from './pollDebrief';

type Completion = { notes: string; mood: string; durationMinutes: number };

/**
 * Save the finished session, then wait (briefly) for the coach's debrief. The workout
 * is saved before anything else runs: badges and the debrief are side features and
 * can only ever delay the athlete, never fail their session.
 */
export function useSessionCompletion(sessionId: string) {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { refresh: refreshBadges } = useBadgeCelebration();
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [debrief, setDebrief] = useState<SessionDebrief | null>(null);
  // The note may still land after the wait; `generating` alone cannot tell the card
  // "still coming" from "it failed", and a spinner that never resolves is worse than
  // no spinner.
  const [notePending, setNotePending] = useState(false);
  // Polling outlives a navigation away, so it needs an explicit stop signal — a
  // setState on an unmounted screen is a warning today and a leak in a loop.
  const leftScreen = useRef(false);
  useEffect(() => () => { leftScreen.current = true; }, []);

  const goHome = () => navigation.reset({ index: 0, routes: [{ name: 'ClientApp' }] });

  const save = async ({ notes, mood, durationMinutes }: Completion) => {
    setSaving(true);
    try {
      await sessionService.completeSession(sessionId, {
        notes: notes.trim() || undefined,
        mood,
        durationMinutes,
      });
    } catch {
      Alert.alert(t('common.error'), t('errors.serverError'));
      setSaving(false);
      return;
    }
    setSaving(false);
    setGenerating(true);
    setNotePending(true);
    // Run badge refresh and AI call in parallel so the popup is queued and
    // rendered before navigation starts (avoids iOS dropping modals that appear
    // mid-transition).
    await Promise.allSettled([
      refreshBadges(),
      aiCoachService.postSession(sessionId),
    ]);

    // postSession returns as soon as the pipeline is queued server-side (it is
    // deliberately fire-and-forget so a completed workout can never fail on it), so
    // the debrief is polled for rather than awaited.
    const found = await pollDebrief(sessionId, setDebrief, () => leftScreen.current);
    if (leftScreen.current) return;
    setGenerating(false);
    setNotePending(false);
    // Nothing to show — behave exactly as this screen did before the debrief existed.
    // The athlete finished their workout; they do not owe us a wait for a card that
    // is not coming.
    if (!found) goHome();
  };

  const continueHome = () => {
    leftScreen.current = true;
    goHome();
  };

  return { saving, generating, debrief, notePending, save, continueHome };
}
