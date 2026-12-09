import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Modal, StyleSheet } from 'react-native';
import { theme, palette, alpha } from '../../../theme';

type Props = {
  visible: boolean;
  password: string;
  onChangePassword: (value: string) => void;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export const DeleteAccountModal: React.FC<Props> = ({ visible, password, onChangePassword, deleting, onCancel, onConfirm }) => {
  const confirmDisabled = !password.trim() || deleting;
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Delete Account</Text>
          <Text style={styles.modalBody}>
            Your account will be permanently deleted after 15 days. Logging in before then will cancel the deletion.{'\n\n'}
            Enter your password to confirm.
          </Text>
          <TextInput
            style={styles.modalInput}
            placeholder="Password"
            placeholderTextColor={palette.gray[500]}
            secureTextEntry
            value={password}
            onChangeText={onChangePassword}
            autoCapitalize="none"
          />
          <View style={styles.modalActions}>
            <TouchableOpacity accessibilityRole="button" style={styles.modalCancel} onPress={onCancel}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              style={[styles.modalConfirm, confirmDisabled && styles.modalConfirmDisabled]}
              onPress={onConfirm}
              disabled={confirmDisabled}
            >
              {deleting ? (
                <ActivityIndicator size="small" color={palette.white} />
              ) : (
                <Text style={styles.modalConfirmText}>Delete</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: alpha(palette.black, 0.7),
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.error,
    marginBottom: 10,
  },
  modalBody: {
    fontSize: 13,
    color: palette.gray[300],
    lineHeight: 20,
    marginBottom: 18,
  },
  modalInput: {
    backgroundColor: theme.glass.fillStrong,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.gray[600],
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: theme.colors.text,
    fontSize: 15,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancel: {
    flex: 1,
    backgroundColor: theme.glass.fillStrong,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  modalCancelText: { fontSize: 14, fontWeight: '600', color: palette.gray[200] },
  modalConfirm: {
    flex: 1,
    backgroundColor: theme.colors.error,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  modalConfirmDisabled: { opacity: 0.45 },
  modalConfirmText: { fontSize: 14, fontWeight: '700', color: palette.white },
});
