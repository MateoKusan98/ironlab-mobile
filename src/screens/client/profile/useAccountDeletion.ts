import { useState } from 'react';
import { Alert } from 'react-native';
import { useAuthStore } from '../../../stores/auth.store';
import { usersService } from '../../../services/users.service';
import { apiErrorMessage } from '../../../utils/apiError';

/**
 * Schedule (password-confirmed) or cancel the 15-day account deletion. Both paths
 * re-fetch the profile so `deletionScheduledAt` — which drives the banner — is the server's.
 */
export function useAccountDeletion() {
  const setUser = useAuthStore((s) => s.setUser);
  const [modalVisible, setModalVisible] = useState(false);
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const openModal = () => setModalVisible(true);
  const closeModal = () => { setModalVisible(false); setPassword(''); };

  const requestDeletion = async () => {
    if (!password.trim()) return;
    setDeleting(true);
    try {
      await usersService.requestAccountDeletion(password);
      closeModal();
      const updatedUser = await usersService.getProfile();
      await setUser(updatedUser);
      Alert.alert(
        'Deletion Scheduled',
        'Your account is scheduled for deletion in 15 days. Logging back in before then will cancel this.',
      );
    } catch (e: unknown) {
      const msg = apiErrorMessage(e, 'Incorrect password. Please try again.');
      Alert.alert('Error', msg);
    } finally {
      setDeleting(false);
    }
  };

  const cancelDeletion = () => {
    Alert.alert('Cancel Deletion', 'Are you sure you want to keep your account?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, keep account',
        onPress: async () => {
          setCancelling(true);
          try {
            await usersService.cancelAccountDeletion();
            const updatedUser = await usersService.getProfile();
            await setUser(updatedUser);
          } catch {
            Alert.alert('Error', 'Could not cancel deletion. Please try again.');
          } finally {
            setCancelling(false);
          }
        },
      },
    ]);
  };

  return {
    modalVisible, password, setPassword, deleting, cancelling,
    openModal, closeModal, requestDeletion, cancelDeletion,
  };
}
