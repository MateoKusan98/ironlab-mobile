import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { TFunction } from 'i18next';

/** Photos per check — enough angles for a lift without padding the upload. */
export const MAX_PHOTOS = 3;

/**
 * Let the athlete add photos up to MAX_PHOTOS. Returns the merged list, or null when
 * nothing changed (already full — after telling them — or the picker was cancelled).
 */
export async function pickMorePhotos(current: string[], t: TFunction): Promise<string[] | null> {
  if (current.length >= MAX_PHOTOS) {
    Alert.alert(t('formCheck.max3Photos'), t('formCheck.max3PhotosMsg'));
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: MAX_PHOTOS - current.length,
    quality: 0.8,
  });
  if (result.canceled) return null;
  return [...current, ...result.assets.map((a) => a.uri)].slice(0, MAX_PHOTOS);
}

/** Pick one video no longer than `maxSeconds`; null if cancelled. */
export async function pickVideo(maxSeconds: number): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['videos'],
    quality: 0.7,
    videoMaxDuration: maxSeconds,
  });
  return r.canceled ? null : r.assets[0].uri;
}
