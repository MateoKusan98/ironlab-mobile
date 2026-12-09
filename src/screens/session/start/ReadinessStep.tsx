import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Moon, Minus, ThumbsUp, Fire, Lightning } from 'phosphor-react-native';
import { Card } from '../../../components/ui';
import { palette } from '../../../theme';
import { ReadinessForm } from './useReadinessForm';
import { styles } from './startSession.styles';

const MOOD_VALUES = ['tired', 'neutral', 'good', 'great', 'elite'] as const;
const MOOD_ICONS: Record<string, React.ReactElement> = {
  tired:   <Moon size={24} weight="fill" color={palette.coolGray[500]} />,
  neutral: <Minus size={24} weight="bold" color={palette.coolGray[400]} />,
  good:    <ThumbsUp size={24} weight="fill" color={palette.brand[500]} />,
  great:   <Fire size={24} weight="fill" color={palette.error[500]} />,
  elite:   <Lightning size={24} weight="fill" color={palette.yellow[500]} />,
};

/** Step 1: how the athlete feels today — the inputs the workout is built from. */
export const ReadinessStep: React.FC<{ form: ReadinessForm; submitting: boolean; onSubmit: () => void }> = ({ form, submitting, onSubmit }) => {
  const { t } = useTranslation();
  const moods = MOOD_VALUES.map((v) => ({ icon: MOOD_ICONS[v], value: v, name: t(`session.moods.${v}`) }));
  const energyLabels = ['', t('session.energyLabels.1'), t('session.energyLabels.2'), t('session.energyLabels.3'), t('session.energyLabels.4'), t('session.energyLabels.5')];

  return (
    <>
      {/* Mood */}
      <Card padding={20} style={styles.cardSpacing}>
        <Text style={styles.cardLabel}>{t('session.howAreYouFeeling')}</Text>
        <View style={styles.moodRow}>
          {moods.map((m) => (
            <TouchableOpacity
              accessibilityRole="button"
              key={m.value}
              style={[styles.moodBtn, form.mood === m.value && styles.moodBtnActive]}
              onPress={() => form.setMood(m.value)}
            >
              <View style={styles.moodEmoji}>{m.icon}</View>
              <Text style={[styles.moodName, form.mood === m.value && styles.moodNameActive]}>{m.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      {/* Energy Level */}
      <Card padding={20} style={styles.cardSpacing}>
        <Text style={styles.cardLabel}>{t('session.energyLevel')}</Text>
        <Text style={styles.energyValue}>{energyLabels[form.energyLevel]}</Text>
        <View style={styles.energyDots}>
          {[1, 2, 3, 4, 5].map((lvl) => (
            <TouchableOpacity
              key={lvl}
              onPress={() => form.setEnergyLevel(lvl)}
              style={styles.dotWrap}
              accessibilityRole="button"
              accessibilityLabel={t('session.energyLevel') + ' ' + lvl}
              accessibilityState={{ selected: lvl === form.energyLevel }}
            >
              <View style={[styles.dot, lvl <= form.energyLevel && styles.dotActive]} />
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, form.errors.bodyweight && styles.statCardError]}>
          <Text style={styles.statLabel}>{t('session.bodyweight')} <Text style={styles.required}>*</Text></Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.statInput}
              value={form.bodyweight}
              onChangeText={form.setBodyweight}
              keyboardType="decimal-pad"
              placeholder="0.0"
              placeholderTextColor={palette.gray[500]}
            />
            <Text style={styles.statUnit}>kg</Text>
          </View>
          {form.errors.bodyweight && <Text style={styles.errorText}>{form.errors.bodyweight}</Text>}
        </View>
        <View style={[styles.statCard, form.errors.sleep && styles.statCardError]}>
          <Text style={styles.statLabel}>{t('session.sleep')} <Text style={styles.required}>*</Text></Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.statInput}
              value={form.sleepHours}
              onChangeText={form.setSleepHours}
              keyboardType="decimal-pad"
              placeholder="0.0"
              placeholderTextColor={palette.gray[500]}
            />
            <Text style={styles.statUnit}>hrs</Text>
          </View>
          {form.errors.sleep && <Text style={styles.errorText}>{form.errors.sleep}</Text>}
        </View>
      </View>

      {/* Continue to workout */}
      <TouchableOpacity
        accessibilityRole="button"
        style={[styles.startBtn, submitting && styles.startBtnDisabled]}
        onPress={onSubmit}
        disabled={submitting}
      >
        {submitting
          ? <ActivityIndicator color={palette.white} />
          : <Text style={styles.startBtnText}>{t('session.seeWorkout')}</Text>
        }
      </TouchableOpacity>
    </>
  );
};
