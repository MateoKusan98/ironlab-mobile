import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { palette } from '../../../theme';
import { ScanCard } from './ScanCard';
import { BodyScanReport, bodyFatRating, compositionSegments } from './bodyScanReport';
import { BADGE_TINT, styles } from './scanResult.styles';

export const BodyCompositionCard: React.FC<{ report: BodyScanReport; isFemale: boolean }> = ({ report, isFemale }) => {
  const { t } = useTranslation();
  const rating = bodyFatRating(report.bodyFatPercentage, isFemale);
  const seg = compositionSegments(report);
  const legend = [
    { key: 'water', label: t('scanResult.water'), pct: seg.water, color: palette.info[500] },
    { key: 'fat', label: t('scanResult.fat'), pct: seg.fat, color: palette.error[400] },
    { key: 'lean', label: t('scanResult.lean'), pct: seg.leanOther, color: palette.success[500] },
  ];
  return (
    <ScanCard>
      <View style={styles.ringRow}>
        <View style={styles.ringOuter}>
          <View style={[styles.ringProgress, { borderColor: rating.color }]}>
            <Text style={[styles.ringValue, { color: rating.color }]}>{report.bodyFatPercentage.toFixed(1)}%</Text>
            <Text style={styles.ringLabel}>{t('scanResult.bodyFat')}</Text>
          </View>
        </View>
        <View style={styles.ringStats}>
          <View style={styles.ringStat}>
            <Text style={styles.ringStatValue}>{report.fatMassKg} kg</Text>
            <Text style={styles.ringStatLabel}>{t('scanResult.fatMass')}</Text>
          </View>
          <View style={[styles.ratingBadge, { backgroundColor: rating.color + BADGE_TINT }]}>
            <Text style={[styles.ratingText, { color: rating.color }]}>{rating.label}</Text>
          </View>
          <View style={styles.ringStat}>
            <Text style={styles.ringStatValue}>{report.leanMassKg} kg</Text>
            <Text style={styles.ringStatLabel}>{t('scanResult.leanMass')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.compBarWrap}>
        <View style={styles.compBar}>
          {legend.map((s) => <View key={s.key} style={[styles.compSeg, { flex: s.pct, backgroundColor: s.color }]} />)}
        </View>
        <View style={styles.compLegend}>
          {legend.map((s) => (
            <View key={s.key} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: s.color }]} />
              <Text style={styles.legendText}>{s.label} {s.pct.toFixed(0)}%</Text>
            </View>
          ))}
        </View>
      </View>
    </ScanCard>
  );
};
