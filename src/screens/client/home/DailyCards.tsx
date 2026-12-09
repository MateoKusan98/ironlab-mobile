import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, DimensionValue } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ClipboardText, CheckCircle, ForkKnife, Sneaker } from 'phosphor-react-native';
import { Card } from '../../../components/ui';
import { CheckInView } from '../../../services/ai-coach.service';
import { theme, palette } from '../../../theme';
import { homeCardStyles } from './homeCard.styles';

const STEP_GOAL = 10_000;

/**
 * The athlete's daily report to their COACH, so Home renders it only for athletes
 * who have one. Someone with no coach has nobody to send it to, and a coach's own
 * account is not an athlete at all.
 */
export const CheckInCard: React.FC<{ checkIn: CheckInView | null; onPress: () => void }> = ({ checkIn, onPress }) => {
  const { t } = useTranslation();
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={t('home.checkInTitle')}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <Card style={homeCardStyles.cardSpacing}>
        <View style={homeCardStyles.cardHeader}>
          <ClipboardText size={22} weight="bold" color={palette.brand[400]} />
          <Text style={homeCardStyles.cardTitle}>{t('home.checkInTitle')}</Text>
          {checkIn?.submitted && (
            <CheckCircle size={20} weight="fill" color={palette.success[500]} />
          )}
        </View>
        <Text style={styles.checkInPrompt}>
          {checkIn?.submitted ? t('home.checkInDone') : t('home.checkInPrompt')}
        </Text>
      </Card>
    </TouchableOpacity>
  );
};

export const NutritionTodayCard: React.FC<{ calories: number; meals: number }> = ({ calories, meals }) => {
  const { t } = useTranslation();
  return (
    <Card style={homeCardStyles.cardSpacing}>
      <View style={homeCardStyles.cardHeader}>
        <ForkKnife size={22} weight="bold" color={palette.brand[400]} />
        <Text style={homeCardStyles.cardTitle}>{t('home.nutritionToday')}</Text>
      </View>
      <View style={styles.nutritionRow}>
        <View style={styles.nutritionStat}>
          <Text style={styles.nutritionValue}>{calories}</Text>
          <Text style={styles.nutritionLabel}>{t('home.calories')}</Text>
        </View>
        <View style={styles.nutritionDivider} />
        <View style={styles.nutritionStat}>
          <Text style={styles.nutritionValue}>{meals}</Text>
          <Text style={styles.nutritionLabel}>{t('home.meals')}</Text>
        </View>
      </View>
    </Card>
  );
};

export const StepsCard: React.FC<{ steps: number }> = ({ steps }) => {
  const { t } = useTranslation();
  const percent = (steps / STEP_GOAL) * 100;
  return (
    <Card style={homeCardStyles.cardSpacing}>
      <View style={homeCardStyles.cardHeader}>
        <Sneaker size={22} weight="bold" color={palette.brand[400]} />
        <Text style={homeCardStyles.cardTitle}>{t('home.todaysSteps')}</Text>
      </View>
      <View style={styles.stepRow}>
        <Text style={styles.stepCount}>{steps.toLocaleString()}</Text>
        <Text style={styles.stepGoal}>/ {STEP_GOAL.toLocaleString()}</Text>
      </View>
      <View style={styles.stepBarBg}>
        <View style={[styles.stepBarFill, { width: `${Math.min(percent, 100)}%` as DimensionValue }]} />
      </View>
      <Text style={styles.stepPercent}>
        {steps >= STEP_GOAL ? t('home.goalReached') : t('home.percentOfGoal', { percent: Math.round(percent) })}
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  checkInPrompt: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 19 },

  nutritionRow: { flexDirection: 'row', alignItems: 'center' },
  nutritionStat: { flex: 1, alignItems: 'center' },
  nutritionValue: { fontSize: 28, fontWeight: '800', color: theme.colors.accent },
  nutritionLabel: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  nutritionDivider: { width: 1, height: 40, backgroundColor: theme.colors.border },

  stepRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 10 },
  stepCount: { fontSize: 32, fontWeight: '900', color: theme.colors.text },
  stepGoal: { fontSize: 14, color: theme.colors.textSecondary, marginLeft: 4 },
  stepBarBg: { height: 6, borderRadius: 3, backgroundColor: theme.glass.fillStrong, overflow: 'hidden', marginBottom: 6 },
  stepBarFill: { height: '100%', borderRadius: 3, backgroundColor: palette.brand[500] },
  stepPercent: { fontSize: 12, color: theme.colors.textSecondary },
});
