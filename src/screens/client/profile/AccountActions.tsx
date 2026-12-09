import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../../stores/auth.store';
import { useLogout } from '../../../hooks/useAuth';
import { theme, palette } from '../../../theme';
import { useAccountDeletion } from './useAccountDeletion';
import { DeleteAccountModal } from './DeleteAccountModal';

const DeletionScheduledBanner: React.FC<{ scheduledAt: string; cancelling: boolean; onCancel: () => void }> = ({
  scheduledAt, cancelling, onCancel,
}) => (
  <View style={styles.deletionBanner}>
    <Text style={styles.deletionBannerTitle}>Account Deletion Scheduled</Text>
    <Text style={styles.deletionBannerSub}>
      Your account will be permanently deleted on{' '}
      {new Date(scheduledAt).toLocaleDateString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric',
      })}.
      {'\n'}Log in again or tap below to cancel.
    </Text>
    <TouchableOpacity
      accessibilityRole="button"
      style={styles.cancelDeletionBtn}
      onPress={onCancel}
      disabled={cancelling}
    >
      {cancelling ? (
        <ActivityIndicator size="small" color={palette.white} />
      ) : (
        <Text style={styles.cancelDeletionBtnText}>Cancel Deletion</Text>
      )}
    </TouchableOpacity>
  </View>
);

/** Delete-account (or its pending-deletion banner) and sign out — the bottom of Profile. */
export const AccountActions: React.FC = () => {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const logoutMutation = useLogout();
  const deletion = useAccountDeletion();

  const confirmLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logoutMutation.mutate() },
    ]);
  };

  return (
    <>
      {user?.deletionScheduledAt ? (
        <DeletionScheduledBanner
          scheduledAt={user.deletionScheduledAt}
          cancelling={deletion.cancelling}
          onCancel={deletion.cancelDeletion}
        />
      ) : (
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.deleteAccountButton}
          onPress={deletion.openModal}
        >
          <Text style={styles.deleteAccountText}>Delete Account</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity accessibilityRole="button" style={styles.logoutButton} onPress={confirmLogout}>
        <Text style={styles.logoutText}>{t('profile.signOut')}</Text>
      </TouchableOpacity>

      <DeleteAccountModal
        visible={deletion.modalVisible}
        password={deletion.password}
        onChangePassword={deletion.setPassword}
        deleting={deletion.deleting}
        onCancel={deletion.closeModal}
        onConfirm={deletion.requestDeletion}
      />
    </>
  );
};

const styles = StyleSheet.create({
  logoutButton: {
    backgroundColor: theme.colors.error + '20',
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.error + '40',
  },
  logoutText: { fontSize: theme.fontSize.md, fontWeight: theme.fontWeight.semibold, color: theme.colors.error },

  deleteAccountButton: {
    backgroundColor: 'transparent',
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.error + '30',
    marginBottom: 10,
  },
  deleteAccountText: { fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.semibold, color: theme.colors.error + 'bb' },

  deletionBanner: {
    backgroundColor: theme.colors.error + '18',
    borderRadius: theme.borderRadius.md,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.error + '40',
  },
  deletionBannerTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.error,
    marginBottom: 6,
  },
  deletionBannerSub: {
    fontSize: 12,
    color: palette.gray[300],
    lineHeight: 18,
    marginBottom: 14,
  },
  cancelDeletionBtn: {
    backgroundColor: theme.colors.error,
    borderRadius: theme.borderRadius.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelDeletionBtnText: { fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.bold, color: palette.white },
});
