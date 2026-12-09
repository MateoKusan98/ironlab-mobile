import { useEffect, useState } from 'react';
import { Alert, Animated, Easing } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../../stores/auth.store';
import { usersService } from '../../../services/users.service';

const SPIN_PERIOD_MS = 1200;

/**
 * Pick → upload → advance. An avatar is optional, so a failed upload logs and moves
 * on rather than stranding the athlete on step two of onboarding.
 */
export function useAvatarUpload(onDone: () => void) {
  const { t } = useTranslation();
  const setUser = useAuthStore((s) => s.setUser);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [spin] = useState(() => new Animated.Value(0));

  // The ring is an indeterminate spinner, so it loops for as long as the upload
  // runs — a single pass leaves it frozen on screen for any slower upload.
  // It starts here rather than in upload() because the Animated.View it
  // drives does not exist until isUploading puts it in the tree, and a
  // native-driver animation started before its node mounts silently no-ops.
  useEffect(() => {
    if (!isUploading) return;
    spin.setValue(0);
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: SPIN_PERIOD_MS, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [isUploading, spin]);

  const upload = async (uri: string) => {
    setIsUploading(true);
    setUploadPercent(0);
    try {
      const updatedUser = await usersService.uploadAvatar(uri, setUploadPercent);
      await setUser(updatedUser);
    } catch (err) {
      console.warn('Avatar upload failed, continuing without avatar:', err);
    } finally {
      setIsUploading(false);
      onDone();
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('setup.permissionDenied'), t('setup.galleryPermission'));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      setAvatar(uri);
      upload(uri);
    }
  };

  const spinRotation = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return { avatar, isUploading, uploadPercent, spinRotation, pickImage };
}

export type AvatarUpload = ReturnType<typeof useAvatarUpload>;
