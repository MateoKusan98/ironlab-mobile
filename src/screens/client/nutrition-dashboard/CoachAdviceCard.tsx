import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Robot } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';
import { aiCoachService } from '../../../services/ai-coach.service';

/** M-7EO's nutrition note. Renders nothing until (and unless) advice arrives. */
export const CoachAdviceCard: React.FC = () => {
  const { t } = useTranslation();
  const [nutritionAdvice, setNutritionAdvice] = useState<string | null>(null);

  useEffect(() => {
    aiCoachService.getNutritionAdvice()
      .then((r) => setNutritionAdvice(r.advice))
      .catch(() => {});
  }, []);

  if (!nutritionAdvice) return null;
  return (
    <View style={styles.adviceCard}>
      <View style={styles.adviceHeader}>
        <Robot size={16} weight="fill" color={palette.brand[400]} />
        <Text style={styles.adviceLabel}>{t('nutritionDashboard.mEoSays')}</Text>
      </View>
      <Text style={styles.adviceText}>{nutritionAdvice}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  adviceCard: {
    backgroundColor: theme.glass.fill,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
    borderRadius: theme.card.radius,
    padding: 16,
    marginHorizontal: 4,
    marginBottom: 24,
  },
  adviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  adviceLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.brand[400],
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  adviceText: {
    color: palette.zinc[200],
    fontSize: 14,
    lineHeight: 21,
  },
});
