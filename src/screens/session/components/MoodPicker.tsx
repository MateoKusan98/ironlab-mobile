import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Moon, Minus, ThumbsUp, Fire, Lightning } from 'phosphor-react-native';
import { palette } from '../../../theme';

const MOOD_VALUES = ['tired', 'neutral', 'good', 'great', 'elite'] as const;
const MOOD_ICONS: Record<string, React.ReactElement> = {
  tired:   <Moon size={24} weight="fill" color={palette.coolGray[500]} />,
  neutral: <Minus size={24} weight="bold" color={palette.coolGray[400]} />,
  good:    <ThumbsUp size={24} weight="fill" color={palette.brand[500]} />,
  great:   <Fire size={24} weight="fill" color={palette.error[500]} />,
  elite:   <Lightning size={24} weight="fill" color={palette.yellow[500]} />,
};

/** The five-mood row asked before a session (readiness) and after it (summary). */
export const MoodPicker: React.FC<{ value: string; onChange: (mood: string) => void }> = ({ value, onChange }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.moodRow}>
      {MOOD_VALUES.map((mood) => (
        <TouchableOpacity
          accessibilityRole="button"
          key={mood}
          style={[styles.moodBtn, value === mood && styles.moodBtnActive]}
          onPress={() => onChange(mood)}
        >
          <View style={styles.moodEmoji}>{MOOD_ICONS[mood]}</View>
          <Text style={[styles.moodName, value === mood && styles.moodNameActive]}>{t(`session.moods.${mood}`)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
  moodBtn: { alignItems: 'center', flex: 1, paddingVertical: 10, borderRadius: 12, marginHorizontal: 2 },
  moodBtnActive: { backgroundColor: palette.brand[600] + '33' },
  moodEmoji: { marginBottom: 4 },
  moodName: { fontSize: 10, color: palette.gray[400], fontWeight: '600' },
  moodNameActive: { color: palette.brand[400] },
});
