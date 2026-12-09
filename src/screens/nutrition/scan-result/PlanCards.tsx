import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { ScanCard } from './ScanCard';
import { BodyScanReport, RETENTION_SCALE_MAX, WaterRetention, retentionColor } from './bodyScanReport';
import { BADGE_TINT, macroStyles, styles } from './scanResult.styles';

const RETENTION_PIPS = Array.from({ length: RETENTION_SCALE_MAX }, (_, i) => i + 1);

export const WaterRetentionCard: React.FC<{ retention: WaterRetention }> = ({ retention }) => {
  const { t } = useTranslation();
  const color = retentionColor(retention.level);
  return (
    <ScanCard>
      <View style={styles.leverageHeader}>
        <Text style={styles.sectionTitle}>{t('scanResult.waterRetentionTitle')}</Text>
        <View style={[styles.ratingBadge, { backgroundColor: color + BADGE_TINT }]}>
          <Text style={[styles.ratingText, { color }]}>{t(`scanResult.retention.${retention.level}`)}</Text>
        </View>
      </View>
      <View style={styles.retentionScale}>
        {RETENTION_PIPS.map((n) => (
          <View key={n} style={[styles.retentionPip, { backgroundColor: n <= retention.score ? color : theme.colors.cardElevated }]} />
        ))}
      </View>
      <Text style={styles.retentionNote}>{retention.note}</Text>
    </ScanCard>
  );
};

export const StrategyCard: React.FC<{ goal: string; explanation: string }> = ({ goal, explanation }) => {
  const { t } = useTranslation();
  return (
    <ScanCard style={styles.strategyCard}>
      <View style={styles.strategyHeader}>
        <Text style={styles.strategyGoalBadge}>{goal}</Text>
        <Text style={styles.strategyTitle}>{t('scanResult.aiStrategy')}</Text>
      </View>
      <Text style={styles.strategyText}>{explanation}</Text>
    </ScanCard>
  );
};

const MacroChip: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
  <View style={macroStyles.chip}>
    <Text style={[macroStyles.value, { color }]}>{value}g</Text>
    <Text style={macroStyles.label}>{label}</Text>
  </View>
);

export const NutritionTargetsCard: React.FC<{ report: BodyScanReport }> = ({ report }) => {
  const { t } = useTranslation();
  return (
    <ScanCard>
      <Text style={styles.sectionTitle}>{t('scanResult.nutritionTargets')}</Text>
      <View style={styles.calorieRow}>
        <Text style={styles.calorieValue}>{report.calories.toLocaleString()}</Text>
        <Text style={styles.calorieUnit}> kcal / {t('scanResult.day')}</Text>
      </View>
      <View style={styles.macrosRow}>
        <MacroChip label="Protein" value={report.macros.protein} color={palette.brand[500]} />
        <MacroChip label="Carbs" value={report.macros.carbs} color={palette.warning[400]} />
        <MacroChip label="Fat" value={report.macros.fat} color={palette.error[400]} />
      </View>
    </ScanCard>
  );
};
