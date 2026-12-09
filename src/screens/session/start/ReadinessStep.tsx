import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from '../../../components/ui';
import { palette } from '../../../theme';
import { MoodPicker } from '../components/MoodPicker';
import { ReadinessForm } from './useReadinessForm';
import { styles } from './startSession.styles';

/** Step 1: how the athlete feels today — the inputs the workout is built from. */
export const ReadinessStep: React.FC<{ form: ReadinessForm; submitting: boolean; onSubmit: () => void }> = ({ form, submitting, onSubmit }) => {
  const { t } = useTranslation();
  const energyLabels = ['', t('session.energyLabels.1'), t('session.energyLabels.2'), t('session.energyLabels.3'), t('session.energyLabels.4'), t('session.energyLabels.5')];

  return (
    <>
      {/* Mood */}
      <Card padding={20} style={styles.cardSpacing}>
        <Text style={styles.cardLabel}>{t('session.howAreYouFeeling')}</Text>
        <MoodPicker value={form.mood} onChange={form.setMood} />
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
