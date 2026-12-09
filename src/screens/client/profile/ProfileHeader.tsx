import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'phosphor-react-native';
import { UserRole } from '@shared';
import { useAuthStore } from '../../../stores/auth.store';
import { usersService } from '../../../services/users.service';
import { theme, palette } from '../../../theme';
import { InlineIcon } from '../../../components/ui/InlineIcon';

const ROLE_LABELS: Record<string, string> = {
  [UserRole.ROLE_SUPER_ADMIN]: 'Super Admin',
  [UserRole.ROLE_ADMIN]:       'Admin',
  [UserRole.ROLE_COACH]:       'Coach',
  [UserRole.ROLE_TRAINEE]:     'Trainee',
};

/** Pick a square photo from the library and upload it as the avatar. */
function useAvatarUpload() {
  const setUser = useAuthStore((s) => s.setUser);
  const [uploading, setUploading] = useState(false);

  const pickAndUpload = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow access to your photo library to change your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) return;

    const uri = result.assets[0].uri;
    setUploading(true);
    try {
      const updatedUser = await usersService.uploadAvatar(uri);
      await setUser(updatedUser);
    } catch {
      Alert.alert('Upload failed', 'Could not update your profile picture. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return { uploading, pickAndUpload };
}

/** Avatar (tap to change), name, email and role. */
export const ProfileHeader: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const { uploading, pickAndUpload } = useAvatarUpload();

  return (
    <View style={styles.avatarContainer}>
      <TouchableOpacity accessibilityRole="button" onPress={pickAndUpload} disabled={uploading} style={styles.avatarWrapper}>
        <View style={styles.avatar}>
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() || '?'}</Text>
          )}
        </View>
        <View style={styles.avatarEditBadge}>
          {uploading ? (
            <ActivityIndicator size="small" color={palette.white} />
          ) : (
            <InlineIcon icon={Camera} style={styles.avatarEditIcon} />
          )}
        </View>
      </TouchableOpacity>
      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.email}>{user?.email}</Text>
      <View style={styles.roleBadge}>
        <Text style={styles.roleText}>{ROLE_LABELS[user?.role ?? ''] ?? user?.role}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  avatarContainer: { alignItems: 'center', marginBottom: theme.spacing.xl },
  avatarWrapper: { position: 'relative', marginBottom: theme.spacing.md },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { fontSize: 32, fontWeight: theme.fontWeight.bold, color: theme.colors.text },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: palette.brand[600],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.background,
  },
  avatarEditIcon: { fontSize: 12 },
  name: { fontSize: theme.fontSize.xl, fontWeight: theme.fontWeight.bold, color: theme.colors.text },
  email: { fontSize: theme.fontSize.sm, color: theme.colors.textSecondary, marginTop: theme.spacing.xs },
  roleBadge: {
    backgroundColor: theme.colors.primaryDark + '40',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
    marginTop: theme.spacing.sm,
  },
  roleText: { fontSize: theme.fontSize.xs, fontWeight: theme.fontWeight.semibold, color: theme.colors.primaryLight },
});
