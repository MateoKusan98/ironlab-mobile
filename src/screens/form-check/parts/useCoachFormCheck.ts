import { useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { formCheckService, FormCheckRequest } from '../../../services/form-check.service';
import { apiErrorMessage } from '../../../utils/apiError';

type CoachMedia = { uri: string; type: 'image' | 'video' };

/** A review request to an IronLab coach (one photo or video) and the athlete's past requests. */
export function useCoachFormCheck() {
  const { t } = useTranslation();
  const [media, setMedia] = useState<CoachMedia | null>(null);
  const [exercise, setExercise] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [myRequests, setMyRequests] = useState<FormCheckRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [requestsLoaded, setRequestsLoaded] = useState(false);

  const loadMyRequests = async () => {
    if (requestsLoaded) return;
    setLoadingRequests(true);
    try {
      const data = await formCheckService.getMyRequests();
      setMyRequests(data);
      setRequestsLoaded(true);
    } catch {
      // silently ignore
    } finally {
      setLoadingRequests(false);
    }
  };

  const chooseMedia = async () => {
    Alert.alert(t('formCheck.selectMedia'), t('formCheck.selectMediaMsg'), [
      {
        text: t('formCheck.video'),
        onPress: async () => {
          const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], quality: 0.7 });
          if (!r.canceled) setMedia({ uri: r.assets[0].uri, type: 'video' });
        },
      },
      {
        text: t('formCheck.photos'),
        onPress: async () => {
          const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
          if (!r.canceled) setMedia({ uri: r.assets[0].uri, type: 'image' });
        },
      },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  };

  const submit = async () => {
    if (!media) {
      Alert.alert(t('formCheck.noMedia'), t('formCheck.noMediaMsg'));
      return;
    }
    if (!exercise.trim()) {
      Alert.alert(t('formCheck.exerciseRequired'));
      return;
    }
    setSubmitting(true);
    try {
      await formCheckService.submitCoach(
        [media.uri],
        media.type,
        exercise.trim(),
        notes.trim() || undefined,
      );
      setMedia(null);
      setExercise('');
      setNotes('');
      setRequestsLoaded(false);
      await loadMyRequests();
      Alert.alert(t('formCheck.submitSuccess'), t('formCheck.submitSuccessMsg'));
    } catch (e: unknown) {
      Alert.alert(t('formCheck.submitFailed'), apiErrorMessage(e, t('errors.unknownError')));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    media, clearMedia: () => setMedia(null), exercise, setExercise, notes, setNotes,
    submitting, myRequests, loadingRequests, loadMyRequests, chooseMedia, submit,
  };
}

export type CoachFormCheck = ReturnType<typeof useCoachFormCheck>;
