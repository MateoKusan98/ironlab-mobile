import { useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formCheckService, AIFormCheckAnalysis } from '../../../services/form-check.service';
import { useExerciseName } from '../../../hooks/useExerciseName';
import { apiErrorMessage } from '../../../utils/apiError';
import { pickMorePhotos, pickVideo } from './mediaPicking';

/** Keep AI clips short — one or two reps is what the model grades well. */
const AI_VIDEO_MAX_SECONDS = 15;

/**
 * The AI check's draft (photos XOR one video, exercise, notes) and its result. Any
 * change to the media invalidates the previous result. Lives on the screen, not the
 * tab, so it survives tab switches and the full-screen quiz shown while analysing.
 */
export function useAiFormCheck() {
  const { t } = useTranslation();
  const { canonical } = useExerciseName();
  const [images, setImages] = useState<string[]>([]);
  const [video, setVideo] = useState<string | null>(null);
  const [exercise, setExercise] = useState('');
  const [notes, setNotes] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  // Once the AI analysis is back, the quiz stays up showing a "Continue" CTA so the
  // athlete can finish their question before the result is revealed.
  const [analysisReady, setAnalysisReady] = useState(false);
  const [result, setResult] = useState<AIFormCheckAnalysis | null>(null);

  const addPhotos = async () => {
    const next = await pickMorePhotos(images, t);
    if (!next) return;
    setResult(null);
    setVideo(null); // photos and video are alternative inputs
    setImages(next);
  };

  const removePhoto = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setResult(null);
  };

  const chooseVideo = async () => {
    const uri = await pickVideo(AI_VIDEO_MAX_SECONDS);
    if (!uri) return;
    setResult(null);
    setImages([]); // photos and video are alternative inputs
    setVideo(uri);
  };

  const removeVideo = () => {
    setVideo(null);
    setResult(null);
  };

  const analyze = async () => {
    if (!images.length && !video) {
      Alert.alert(t('formCheck.nothingToAnalyze'), t('formCheck.nothingToAnalyzeMsg'));
      return;
    }
    if (!exercise.trim()) {
      Alert.alert(t('formCheck.exerciseRequired'), t('formCheck.exerciseRequiredMsg'));
      return;
    }
    setAnalysisReady(false);
    setAnalyzing(true);
    try {
      // Store the canonical English name, not what the autocomplete showed. The
      // suggestions are localised, so a Croatian athlete picking "Čučanj" used to
      // persist that — and the verdict then never matched the plan's "Squat" when
      // exercise-cues replays it as a cue at the top of the set.
      const canonicalExercise = canonical(exercise.trim());
      const trimmedNotes = notes.trim() || undefined;
      const { aiAnalysis } = video
        ? await formCheckService.analyzeVideo(video, canonicalExercise, trimmedNotes)
        : await formCheckService.analyzeAI(images, canonicalExercise, trimmedNotes);
      setResult(aiAnalysis);
      // Result is in — keep the quiz up and flip it to the "Continue" CTA.
      setAnalysisReady(true);
    } catch (e: unknown) {
      Alert.alert(t('formCheck.analysisFailed'), apiErrorMessage(e, t('errors.unknownError')));
      setAnalyzing(false);
      setAnalysisReady(false);
    }
  };

  /** The athlete tapped Continue on the quiz: drop back to the tab, result inline. */
  const finishWaiting = () => {
    setAnalyzing(false);
    setAnalysisReady(false);
  };

  return {
    images, video, exercise, setExercise, notes, setNotes, analyzing, analysisReady, result,
    addPhotos, removePhoto, chooseVideo, removeVideo, analyze, finishWaiting,
  };
}

export type AiFormCheck = ReturnType<typeof useAiFormCheck>;
