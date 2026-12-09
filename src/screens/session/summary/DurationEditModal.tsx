import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, Alert, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from '../../../components/ui';
import { theme, palette, alpha } from '../../../theme';

/**
 * Final duration sent to the backend — editable in case the clock ran long (e.g. the
 * workout was left open). The hours/minutes fields are seeded each time it opens.
 */
export function useDurationEdit(duration: number, setDuration: (minutes: number) => void) {
  const [visible, setVisible] = useState(false);
  const [editH, setEditH] = useState('');
  const [editM, setEditM] = useState('');

  const open = () => {
    setEditH(String(Math.floor(duration / 60)));
    setEditM(String(duration % 60));
    setVisible(true);
  };

  const save = () => {
    const h = parseInt(editH, 10) || 0;
    const m = parseInt(editM, 10) || 0;
    const total = h * 60 + m;
    if (total <= 0) {
      Alert.alert('Invalid duration', 'Enter a duration greater than zero.');
      return;
    }
    setDuration(total);
    setVisible(false);
  };

  return { visible, editH, setEditH, editM, setEditM, open, close: () => setVisible(false), save };
}

export const DurationEditModal: React.FC<{ edit: ReturnType<typeof useDurationEdit> }> = ({ edit }) => {
  const { t } = useTranslation();
  const { editH, setEditH, editM, setEditM } = edit;
  return (
    <Modal
      visible={edit.visible}
      transparent
      animationType="fade"
      onRequestClose={edit.close}
    >
      <TouchableOpacity
        accessibilityRole="button"
        style={durStyles.overlay}
        activeOpacity={1}
        onPress={edit.close}
      >
        <Card background={palette.gray[900]} borderColor={palette.gray[700]} padding={20} style={durStyles.cardBox}>
          <Text style={durStyles.title}>Edit duration</Text>
          <Text style={durStyles.subtitle}>
            Set how long the workout actually took.
          </Text>
          <View style={durStyles.inputsRow}>
            <View style={durStyles.inputGroup}>
              <TextInput
                style={durStyles.input}
                value={editH}
                onChangeText={setEditH}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={palette.gray[600]}
                maxLength={2}
              />
              <Text style={durStyles.unit}>hours</Text>
            </View>
            <View style={durStyles.inputGroup}>
              <TextInput
                style={durStyles.input}
                value={editM}
                onChangeText={setEditM}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={palette.gray[600]}
                maxLength={2}
              />
              <Text style={durStyles.unit}>min</Text>
            </View>
          </View>
          <View style={durStyles.actions}>
            <TouchableOpacity
              accessibilityRole="button"
              style={[durStyles.actionBtn, durStyles.cancelBtn]}
              onPress={edit.close}
            >
              <Text style={durStyles.cancelText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              style={[durStyles.actionBtn, durStyles.confirmBtn]}
              onPress={edit.save}
            >
              <Text style={durStyles.confirmText}>{t('common.save')}</Text>
            </TouchableOpacity>
          </View>
        </Card>
      </TouchableOpacity>
    </Modal>
  );
};

const durStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: alpha(palette.black, 0.7),
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  cardBox: { width: '100%', maxWidth: 360 },
  title: { fontSize: 18, fontWeight: '800', color: palette.white, marginBottom: 4 },
  subtitle: { fontSize: 13, color: palette.gray[400], marginBottom: 18 },
  inputsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  inputGroup: { flex: 1, alignItems: 'center' },
  input: {
    backgroundColor: theme.glass.fillStrong,
    borderRadius: 12,
    paddingVertical: 14,
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'center',
    width: '100%',
    fontVariant: ['tabular-nums'],
  },
  unit: { fontSize: 12, color: palette.gray[500], fontWeight: '600', marginTop: 6 },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  cancelBtn: { backgroundColor: theme.glass.fillStrong },
  cancelText: { fontSize: 15, fontWeight: '700', color: palette.gray[300] },
  confirmBtn: { backgroundColor: palette.brand[600] },
  confirmText: { fontSize: 15, fontWeight: '700', color: palette.white },
});
