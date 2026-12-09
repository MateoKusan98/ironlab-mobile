import { useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { communityService } from '../../../services/community.service';
import { apiErrorMessage } from '../../../utils/apiError';
import { pickMorePhotos, pickVideo } from './mediaPicking';

/** Community clips can show a full set, so they get longer than the AI's two reps. */
const COMMUNITY_VIDEO_MAX_SECONDS = 30;

/** A form-check post to the community feed; opens the new post once it is created. */
export function useCommunityFormCheck(onPosted: (postId: string) => void) {
  const { t } = useTranslation();
  const [images, setImages] = useState<string[]>([]);
  const [video, setVideo] = useState<string | null>(null);
  const [exercise, setExercise] = useState('');
  const [notes, setNotes] = useState('');
  const [posting, setPosting] = useState(false);

  const addPhotos = async () => {
    const next = await pickMorePhotos(images, t);
    if (!next) return;
    setVideo(null); // photos and video are alternative inputs
    setImages(next);
  };

  const removePhoto = (idx: number) => setImages((prev) => prev.filter((_, i) => i !== idx));

  const chooseVideo = async () => {
    const uri = await pickVideo(COMMUNITY_VIDEO_MAX_SECONDS);
    if (!uri) return;
    setImages([]); // photos and video are alternative inputs
    setVideo(uri);
  };

  const post = async () => {
    if (!images.length && !video) {
      Alert.alert(t('formCheck.noMedia'), t('formCheck.noMediaMsg'));
      return;
    }
    if (!exercise.trim()) {
      Alert.alert(t('formCheck.exerciseRequired'), t('formCheck.exerciseRequiredMsg'));
      return;
    }
    setPosting(true);
    try {
      const created = video
        ? await communityService.createFormCheckPost([video], 'video', exercise.trim(), notes.trim() || undefined)
        : await communityService.createFormCheckPost(images, 'image', exercise.trim(), notes.trim() || undefined);
      setImages([]);
      setVideo(null);
      setExercise('');
      setNotes('');
      onPosted(created.id);
    } catch (e: unknown) {
      Alert.alert(t('formCheck.postFailed'), apiErrorMessage(e, t('errors.unknownError')));
    } finally {
      setPosting(false);
    }
  };

  return {
    images, video, clearVideo: () => setVideo(null), exercise, setExercise, notes, setNotes, posting,
    addPhotos, removePhoto, chooseVideo, post,
  };
}

export type CommunityFormCheck = ReturnType<typeof useCommunityFormCheck>;
