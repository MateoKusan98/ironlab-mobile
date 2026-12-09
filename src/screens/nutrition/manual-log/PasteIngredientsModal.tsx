import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Modal, Alert, TextInput as RNTextInput } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { ParseIngredientsResult } from '@shared';
import { nutritionService } from '../../../services/nutrition.service';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { X } from 'phosphor-react-native';

/** The parse endpoint's own input cap (ParseIngredientsDto). */
const MAX_PASTE_LENGTH = 2000;

interface Props {
  visible: boolean;
  onClose: () => void;
  onParsed: (result: ParseIngredientsResult) => void;
}

/** Paste a free-text ingredient list; the AI parser turns it into priced lines. */
export const PasteIngredientsModal: React.FC<Props> = ({ visible, onClose, onParsed }) => {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [parsing, setParsing] = useState(false);

  const parse = async () => {
    if (!text.trim()) return;
    setParsing(true);
    try {
      onParsed(await nutritionService.parseIngredients(text.trim()));
      setText('');
      onClose();
    } catch {
      Alert.alert(t('common.error'), t('manualFood.parseError'));
    } finally {
      setParsing(false);
    }
  };

  const disabled = !text.trim() || parsing;
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('manualFood.pasteRecipeTitle')}</Text>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.close', { defaultValue: 'Close' })}
          >
            <InlineIcon icon={X} style={styles.closeText} />
          </TouchableOpacity>
        </View>

        <Text style={styles.hint}>{t('manualFood.pasteHint')}</Text>
        <Text style={styles.example}>{t('manualFood.pasteExample')}</Text>

        <RNTextInput
          style={styles.input}
          multiline
          placeholder={t('manualFood.pastePlaceholder')}
          placeholderTextColor={palette.mono[55]}
          value={text}
          onChangeText={setText}
          textAlignVertical="top"
          maxLength={MAX_PASTE_LENGTH}
        />

        <View style={styles.footer}>
          <TouchableOpacity
            accessibilityRole="button"
            style={[styles.analyzeBtn, disabled && styles.analyzeBtnDisabled]}
            onPress={parse}
            disabled={disabled}
          >
            {parsing ? <ActivityIndicator color={palette.black} /> : <Text style={styles.analyzeBtnText}>{t('manualFood.analyzeBtn')}</Text>}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.black },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.backgroundTertiary,
  },
  title: { fontSize: 20, fontWeight: '700', color: palette.white },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.cardElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: palette.white, fontSize: 14, fontWeight: '700' },
  hint: { color: palette.gray[400], fontSize: 14, paddingHorizontal: 24, paddingTop: 20, lineHeight: 20 },
  example: {
    color: palette.mono[55],
    fontSize: 13,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  input: {
    flex: 1,
    marginHorizontal: 24,
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: theme.colors.cardElevated,
    borderRadius: 16,
    padding: 16,
    color: palette.white,
    fontSize: 15,
    lineHeight: 22,
  },
  footer: { padding: 24 },
  analyzeBtn: { backgroundColor: palette.brand[500], borderRadius: 16, height: 56, alignItems: 'center', justifyContent: 'center' },
  analyzeBtnDisabled: { opacity: 0.4 },
  analyzeBtnText: { color: palette.black, fontSize: 16, fontWeight: '700' },
});
