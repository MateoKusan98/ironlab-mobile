import { useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { aiCoachService, FatigueRecommendation, ReviewStatus } from '../../../services/ai-coach.service';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { apiErrorMessage } from '../../../utils/apiError';
import { shouldRegeneratePlan } from '../planFreshness';
import { ReadinessForm } from './useReadinessForm';
import { PlanPreview } from './usePlanPreview';
import { writeReadinessMarker } from './readinessMarker';

export type FatigueGate = { reasons: string[]; level: 'elevated' | 'high'; recommendation: FatigueRecommendation | null };

type Options = {
  params: RootStackParamList['StartSession'] | undefined;
  uid: string | undefined;
  reviewStatus: ReviewStatus | null;
  form: ReadinessForm;
  preview: PlanPreview;
  /** Called when the athlete taps Continue on the quiz once the plan is ready. */
  onRevealWorkout: () => void;
};

/**
 * Readiness answers → today's workout: the fatigue pre-flight, the (possibly
 * regenerated) plan, and the quiz takeover that covers the AI build.
 */
export function useWorkoutGeneration({ params, uid, reviewStatus, form, preview, onRevealWorkout }: Options) {
  const { t } = useTranslation();
  const [planLoading, setPlanLoading] = useState(false);
  // Full-screen pop-quiz that entertains the athlete through the ~20s AI workout
  // build. `generating` shows the quiz; `planReady` flips its loading pill to the
  // "Continue" CTA once the plan is back so they can finish the current question.
  const [generating, setGenerating] = useState(false);
  const [planReady, setPlanReady] = useState(false);
  // Reactive HIGH-fatigue alarm awaiting the athlete's call. Non-null = modal shown.
  const [fatigueGate, setFatigueGate] = useState<FatigueGate | null>(null);
  const [taperBusy, setTaperBusy] = useState(false);
  const coached = reviewStatus?.hasCoach === true;

  // Runs the actual plan generation + transition to step 2. `fatigueDecision` carries
  // the athlete's answer to the readiness gate ('accept' = recover, 'dismiss' = feel fine).
  const proceedGeneration = async (fatigueDecision?: 'accept' | 'dismiss') => {
    setFatigueGate(null);
    // Hand off from the button spinner (preflight) to the full-screen quiz takeover
    // that covers the long AI build.
    setPlanLoading(false);
    setPlanReady(false);
    setGenerating(true);

    try {
      let result = await aiCoachService.getPlan();
      const makeUp = params?.makeUp === true;
      const skipNext = params?.skipNext === true;

      if (shouldRegeneratePlan({ generatedAt: result.generatedAt, coached, flags: params })) {
        // Generate fresh plan using today's readiness data
        await aiCoachService.generatePlan({
          mood: form.mood,
          energyLevel: form.energyLevel,
          sleepHours: form.sleepHours ? parseFloat(form.sleepHours) : undefined,
        }, undefined, makeUp, skipNext, fatigueDecision);
        // Re-fetch to get nextSessionJson and cycle metadata
        result = await aiCoachService.getPlan();
      }

      preview.applyPlanResult(result);

      // Pin this readiness check to the resulting workout so it isn't shown again
      // until a new workout is generated (it can be redone once a new one exists).
      if (uid && result.generatedAt) {
        await writeReadinessMarker(uid, {
          planAt: result.generatedAt,
          mood: form.mood,
          energyLevel: form.energyLevel,
          sleepHours: form.sleepHours,
          bodyweight: form.bodyweight,
        });
      }
      // Plan is ready in the background — keep the quiz up and flip it to the
      // "Continue" CTA. The step-2 reveal happens when the athlete taps Continue.
      setPlanReady(true);
    } catch (err: unknown) {
      Alert.alert(t('common.error'), apiErrorMessage(err, 'Unknown error'));
      setGenerating(false);
      setPlanReady(false);
    }
  };

  // "Taper into it" — the peak-preserving answer when a max attempt is close. Opens the
  // taper window server-side FIRST, then generates: the session that comes back is
  // already the taper (volume down, intensity held), and the attempt is deferred to the
  // end of the window rather than spent tired. Never sends 'accept' — that means deload,
  // which would clear the fatigue and leave the athlete flat for the attempt.
  const acceptTaper = async () => {
    setTaperBusy(true);
    try {
      const res = await aiCoachService.triggerRecoveryWeek('taper');
      setTaperBusy(false);
      if (res.fatigueWarning) Alert.alert(t('session.fatigueGate.taperSetTitle', { defaultValue: 'Taper set' }), res.fatigueWarning);
      await proceedGeneration();
    } catch (err: unknown) {
      setTaperBusy(false);
      // Already in a window / already deloading — the alarm still deserves an answer,
      // so fall through to the normal fatigue-aware generation rather than dead-ending.
      Alert.alert(t('common.error'), apiErrorMessage(err, 'Could not start the taper'));
      await proceedGeneration();
    }
  };

  const seeWorkout = async () => {
    if (!form.validate()) return;
    setPlanLoading(true);

    // Cheap, LLM-free pre-flight: only when we're about to regenerate (a fresh plan
    // for today / make-up / skip), ask the backend whether a reactive HIGH-fatigue
    // alarm needs the athlete's call. If so, surface it and let them choose recovery
    // or "I feel fine" before spending an AI generation.
    try {
      const existing = await aiCoachService.getPlan();
      // Coached athletes never regenerate, so the fatigue gate has no generation to
      // guard — their coach saw the fatigue signals on the draft instead.
      if (shouldRegeneratePlan({ generatedAt: existing.generatedAt, coached, flags: params })) {
        const gate = await aiCoachService.fatigueCheck().catch(() => null);
        if (gate?.requiresAck && gate.reasons.length && (gate.level === 'high' || gate.level === 'elevated')) {
          setPlanLoading(false);
          setFatigueGate({ reasons: gate.reasons, level: gate.level, recommendation: gate.recommendation });
          return;
        }
      }
    } catch {
      // Pre-flight failed (offline, etc.) — fall through to normal generation.
    }

    await proceedGeneration();
  };

  // The gate's primary answer. Never send 'accept' from an elevated gate: the backend
  // treats 'accept' as opting into a deload, and an elevated gate only wants the trim
  // that a plain (fatigue-aware) generation already applies.
  const acceptGate = () =>
    fatigueGate?.recommendation?.action === 'taper'
      ? acceptTaper()
      : proceedGeneration(fatigueGate?.level === 'high' ? 'accept' : undefined);

  const finishWaiting = () => {
    setGenerating(false);
    setPlanReady(false);
    onRevealWorkout();
  };

  return {
    planLoading, generating, planReady, fatigueGate, taperBusy,
    seeWorkout, proceedGeneration, acceptGate, finishWaiting, closeGate: () => setFatigueGate(null),
  };
}
