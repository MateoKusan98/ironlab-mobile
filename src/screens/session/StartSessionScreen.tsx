import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { KeyboardAwareScreen } from '../../components/ui/KeyboardAwareScreen';
import { FitnessQuiz } from '../../components/ui/FitnessQuiz';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LANGUAGE_LOCALES, safeLocaleDateString } from '../../i18n';
import { useSettingsStore } from '../../stores/settings.store';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { palette } from '../../theme';
import { sessionService } from '../../services/session.service';
import { aiCoachService, ReviewStatus, PrForecast } from '../../services/ai-coach.service';
import { useAuthStore } from '../../stores/auth.store';
import { readReadinessMarker } from './start/readinessMarker';
import { useReadinessForm } from './start/useReadinessForm';
import { usePlanPreview } from './start/usePlanPreview';
import { useWorkoutGeneration } from './start/useWorkoutGeneration';
import { useStartWorkout } from './start/useStartWorkout';
import { StartSessionHeader } from './start/StartSessionHeader';
import { ReadinessStep } from './start/ReadinessStep';
import { WorkoutPreviewStep } from './start/WorkoutPreviewStep';
import { FatigueGateModal } from './start/FatigueGateModal';
import { styles } from './start/startSession.styles';

export const StartSessionScreen: React.FC = () => {
  const { t } = useTranslation();
  // Insets from the root provider, not the native SafeAreaView: this screen is a
  // full-screen modal, and SafeAreaView measures its own on-screen position while the
  // modal is still sliding up. It read a top inset of 0 and drew the title under the
  // Dynamic Island (seen in the simulator, 2026-12-09). Window insets do not move.
  const insets = useSafeAreaInsets();
  const safeRoot = [styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }];
  const locale = LANGUAGE_LOCALES[useSettingsStore((s) => s.language)] ?? 'en-US';
  const route = useRoute<RouteProp<RootStackParamList, 'StartSession'>>();
  const uid = useAuthStore((s) => s.user?.id);

  const [step, setStep] = useState<1 | 2>(1);
  const [initializing, setInitializing] = useState(true);
  /**
   * Whether this athlete's sessions go through a coach. `none` (every uncoached
   * athlete) leaves every code path below exactly as it was; anything else means the
   * athlete does NOT generate their own session — the coach's approved one IS the
   * session, and generating here would overwrite what the coach signed off.
   */
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus | null>(null);
  // "Is a record on today?" Free and LLM-free, so it's fetched on entry to step 2
  // rather than gated behind a tap.
  const [prForecast, setPrForecast] = useState<PrForecast | null>(null);

  const form = useReadinessForm();
  const preview = usePlanPreview(route.params);
  const generation = useWorkoutGeneration({
    params: route.params, uid, reviewStatus, form, preview, onRevealWorkout: () => setStep(2),
  });
  const startWorkout = useStartWorkout({ form, plannedExercises: preview.plannedExercises, barLoading: preview.barLoading });

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const [readiness, plan, marker, review] = await Promise.all([
        sessionService.getLastReadiness().catch(() => null),
        aiCoachService.getPlan().catch(() => null),
        readReadinessMarker(uid),
        // A failed read falls back to null, which every check below treats as
        // "uncoached" — i.e. the pre-review behaviour. Failing OPEN is deliberate:
        // an athlete standing in the gym must not be locked out of training because
        // one advisory endpoint was unreachable.
        aiCoachService.getReviewStatus().catch(() => null),
      ]);
      if (cancelled) return;
      setReviewStatus(review);

      // Pre-fill from last session
      form.prefill(readiness);

      // If a readiness check was already submitted for the current pending workout,
      // skip straight to the workout — only re-show it once a new workout is generated.
      const hasPlan = !!(plan?.plan || plan?.nextSessionJson?.exercises?.length);

      // Coached athlete with a released session: it is already theirs to train. Show it
      // straight away rather than routing through the readiness check, whose only job
      // here would be to feed a generation that must not happen.
      if (review?.hasCoach && review.state === 'released' && plan && hasPlan) {
        preview.applyPlanResult(plan);
        setInitializing(false);
        setStep(2);
        return;
      }
      // A make-up, skip-ahead or train-ahead always re-runs readiness → regenerate for
      // the chosen slot, so never short-circuit to the already-generated (natural
      // next-day) plan.
      const params = route.params;
      if (!params?.freeSession && !params?.makeUp && !params?.skipNext && !params?.trainAhead && plan && hasPlan && marker && plan.generatedAt && marker.planAt === plan.generatedAt) {
        preview.applyPlanResult(plan);
        form.restore(marker);
        setStep(2);
      }

      if (!cancelled) setInitializing(false);
    };

    init();
    return () => { cancelled = true; };
  }, []);

  // Fetched on arrival at step 2 rather than in init: the forecast reads the PENDING
  // session to know whether a single or triple is programmed, so asking before
  // generation would report "no attempt scheduled" against the previous workout.
  // Covers both routes into step 2 (a fresh generation and the already-checked
  // short-circuit). Failure is silent — a missing forecast hides the card, and the
  // session must never be blocked by an advisory read.
  useEffect(() => {
    if (step !== 2) return;
    let cancelled = false;
    aiCoachService.prForecast()
      .then((f) => { if (!cancelled) setPrForecast(f); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [step]);

  if (initializing) {
    return (
      <View style={safeRoot}>
        <ActivityIndicator color={palette.brand[500]} style={styles.fill} />
      </View>
    );
  }

  // While the AI builds today's workout, keep the athlete engaged with the quiz
  // instead of a bare spinner. Continue (revealed once ready) drops them into step 2.
  if (generation.generating) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <FitnessQuiz
          loading={!generation.planReady}
          title={t('aiCoach.generating')}
          subtitle={t('aiCoach.buildingWorkout')}
          onFinish={generation.finishWaiting}
        />
      </View>
    );
  }

  // Coached athlete whose next session is still with their coach. There is nothing for
  // them to do here — generating is exactly what must not happen — so say so plainly and
  // tell them when it ships regardless, rather than showing a button that cannot work.
  if (reviewStatus?.hasCoach && reviewStatus.state === 'awaiting_review' && !preview.plannedExercises.length) {
    const liveAt = reviewStatus.autoApproveAt
      ? safeLocaleDateString(new Date(reviewStatus.autoApproveAt), locale, {
          weekday: 'long', hour: '2-digit', minute: '2-digit',
        })
      : null;
    return (
      <View style={safeRoot}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('session.awaitingCoach.title')}</Text>
        </View>
        <View style={styles.awaitingWrap}>
          <Text style={styles.awaitingBody}>{t('session.awaitingCoach.body')}</Text>
          {liveAt && (
            <Text style={styles.awaitingDeadline}>
              {t('session.awaitingCoach.liveAt', { when: liveAt })}
            </Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={safeRoot}>
      <StartSessionHeader step={step} cycleInfo={preview.cycleInfo} comp={preview.comp} />

      <KeyboardAwareScreen contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {step === 1 ? (
          <ReadinessStep form={form} submitting={generation.planLoading} onSubmit={generation.seeWorkout} />
        ) : (
          <WorkoutPreviewStep
            prForecast={prForecast}
            plannedExercises={preview.plannedExercises}
            coachsCall={preview.coachsCall}
            reviewStatus={reviewStatus}
            freeSession={!!route.params?.freeSession}
            starting={startWorkout.loading}
            onStart={startWorkout.start}
          />
        )}
      </KeyboardAwareScreen>

      <FatigueGateModal
        gate={generation.fatigueGate}
        taperBusy={generation.taperBusy}
        onAccept={generation.acceptGate}
        onDismiss={() => generation.proceedGeneration('dismiss')}
        onClose={generation.closeGate}
      />
    </View>
  );
};
