import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { Minus } from 'phosphor-react-native';
import { useAuthStore } from '../../../stores/auth.store';
import { aiCoachService } from '../../../services/ai-coach.service';
import { nutritionService } from '../../../services/nutrition.service';
import { theme, palette } from '../../../theme';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { cardStyles } from './profileCard.styles';

const DAY_VALUES = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

// Optimal day spreads per session count (maximise rest between sessions)
const OPTIMAL_DAYS: Record<number, string[]> = {
  1: ['saturday'],
  2: ['tuesday', 'friday'],
  3: ['monday', 'wednesday', 'friday'],
  4: ['monday', 'tuesday', 'thursday', 'friday'],
  5: ['monday', 'tuesday', 'wednesday', 'friday', 'saturday'],
  6: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
  7: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
};

const STEPPER_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

/** The athlete's weekly training days: loaded from the plan, saved back on demand. */
function useTrainingDays() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [trainingDays, setTrainingDays] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    aiCoachService.getPlan()
      .then((data) => {
        if (data.trainingDays) setTrainingDays(data.trainingDays);
      })
      .catch(() => {});
  }, []);

  const toggleDay = (day: string) => {
    setTrainingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const setSessionCount = (count: number) => setTrainingDays(OPTIMAL_DAYS[count] ?? []);

  const save = async () => {
    setSaving(true);
    try {
      await aiCoachService.saveTrainingDays(trainingDays);
      // If nutrition is already set up, re-derive the calorie + macro target from
      // the new training frequency so the dashboard stays in sync with the schedule.
      let recalculated = false;
      if (user?.isNutritionSetupComplete) {
        try {
          await nutritionService.computeTargets({ trainingDaysPerWeek: trainingDays.length });
          queryClient.invalidateQueries({ queryKey: ['nutritionSummary'] });
          queryClient.invalidateQueries({ queryKey: ['nutritionCalendar'] });
          recalculated = true;
        } catch {
          // Non-fatal: schedule still saved even if the target recompute fails.
        }
      }
      Alert.alert(
        t('profile.scheduleSavedTitle'),
        recalculated ? t('profile.scheduleSavedRecalc') : t('profile.scheduleSaved'),
      );
    } catch {
      Alert.alert(t('common.error'), t('profile.scheduleSaveError'));
    } finally {
      setSaving(false);
    }
  };

  return { trainingDays, saving, toggleDay, setSessionCount, save };
}

export const TrainingDaysSection: React.FC = () => {
  const { t } = useTranslation();
  const { trainingDays, saving, toggleDay, setSessionCount, save } = useTrainingDays();
  const days = DAY_VALUES.map((v) => ({ value: v, short: t(`history.${v}`) }));

  return (
    <View style={cardStyles.section}>
      <Text style={cardStyles.sectionLabel}>{t('profile.trainingDays').toUpperCase()}</Text>
      <Text style={cardStyles.sectionSub}>{t('profile.trainingDaysSub')}</Text>

      <View style={styles.sessionCountRow}>
        <Text style={styles.sessionCountLabel}>{t('profile.sessionsPerWeek')}</Text>
        <View style={styles.sessionStepper}>
          <TouchableOpacity
            style={styles.sessionStepBtn}
            onPress={() => setSessionCount(Math.max(1, trainingDays.length - 1))}
            hitSlop={STEPPER_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.decreaseTrainingDays', { defaultValue: 'One fewer training day' })}
          >
            <InlineIcon icon={Minus} style={styles.sessionStepText} />
          </TouchableOpacity>
          <Text style={styles.sessionStepValue}>{trainingDays.length}</Text>
          <TouchableOpacity
            style={styles.sessionStepBtn}
            onPress={() => setSessionCount(Math.min(7, trainingDays.length + 1))}
            hitSlop={STEPPER_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.increaseTrainingDays', { defaultValue: 'One more training day' })}
          >
            <Text style={styles.sessionStepText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sessionCountHint}>{t('profile.trainingDaysHint')}</Text>

      <View style={styles.dayGrid}>
        {days.map((day) => {
          const active = trainingDays.includes(day.value);
          return (
            <TouchableOpacity
              key={day.value}
              style={[styles.dayBtn, active && styles.dayBtnActive]}
              onPress={() => toggleDay(day.value)}
              accessibilityRole="checkbox"
              accessibilityLabel={day.short}
              accessibilityState={{ checked: active }}
            >
              <Text style={[styles.dayBtnText, active && styles.dayBtnTextActive]}>{day.short}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={save}
        disabled={saving}
      >
        <Text style={styles.saveBtnText}>
          {saving ? t('common.saving') : t('profile.saveSchedule', { count: trainingDays.length })}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  sessionCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sessionCountLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: palette.gray[100],
  },
  sessionStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  sessionStepBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.glass.fillStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionStepText: {
    fontSize: 20,
    fontWeight: '700',
    color: palette.brand[400],
    lineHeight: 24,
  },
  sessionStepValue: {
    fontSize: 22,
    fontWeight: '800',
    color: palette.white,
    minWidth: 28,
    textAlign: 'center',
  },
  sessionCountHint: {
    fontSize: 11,
    color: palette.gray[500],
    marginBottom: 14,
  },

  dayGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  dayBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: theme.glass.fillStrong,
    borderWidth: 1,
    borderColor: palette.gray[600],
  },
  dayBtnActive: {
    backgroundColor: palette.brand[600],
    borderColor: palette.brand[500],
  },
  dayBtnText: { fontSize: 13, fontWeight: '700', color: palette.gray[400] },
  dayBtnTextActive: { color: palette.white },

  saveBtn: {
    backgroundColor: palette.brand[600],
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { fontSize: 14, fontWeight: '700', color: palette.white },
});
