import React from 'react';
import { View, Text, TouchableOpacity, Modal, Animated, StyleSheet } from 'react-native';
import { theme, palette, alpha } from '../../../theme';

type Props = {
  visible: boolean;
  translateY: Animated.Value;
  onRequestClose: () => void;
  icon: React.ReactNode;
  /** Omitted while the sheet has no content (closed) — the chrome still renders. */
  copy?: {
    title: string;
    subtitle: string;
    confirmLabel: string;
    onConfirm: () => void;
    cancelLabel: string;
    onCancel: () => void;
  };
};

/** Home's one-question bottom sheet: icon, question, a primary answer and a quiet one. */
export const ConfirmSheet: React.FC<Props> = ({ visible, translateY, onRequestClose, icon, copy }) => (
  <Modal transparent visible={visible} animationType="none" onRequestClose={onRequestClose}>
    <View style={styles.overlay}>
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        <View style={styles.handle} />
        <View style={styles.iconWrap}>{icon}</View>
        {copy ? (
          <>
            <Text style={styles.question}>{copy.title}</Text>
            <Text style={styles.subtitle}>{copy.subtitle}</Text>
            <TouchableOpacity accessibilityRole="button" style={styles.yesBtn} onPress={copy.onConfirm}>
              <Text style={styles.yesBtnText}>{copy.confirmLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={styles.noBtn} onPress={copy.onCancel}>
              <Text style={styles.noBtnText}>{copy.cancelLabel}</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </Animated.View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: alpha(palette.black, 0.6),
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: theme.colors.border,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: palette.gray[600],
    marginBottom: 20,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: palette.brand[900] + '40',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: palette.brand[700],
  },
  question: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 28,
  },
  yesBtn: {
    backgroundColor: palette.brand[600],
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  yesBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: palette.white,
  },
  noBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    width: '100%',
  },
  noBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: palette.gray[400],
  },
});
