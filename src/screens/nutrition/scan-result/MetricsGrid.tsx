import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Bone, Drop, Fire, HandFist, Lightning, Percent } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { Card } from '../../../components/ui';
import { GlassIcon } from '../../../components/ui/GlassIcon';
import { BodyScanReport, METABOLIC_AGE_GOOD_MAX, VISCERAL_FAT_SCALE_MAX, visceralFatColor } from './bodyScanReport';
import { CARD_BG, CARD_BORDER, metricStyles, styles } from './scanResult.styles';

type MetricProps = { icon: Icon; value: string; label: string; sub?: string; accent: string };

const MetricCard: React.FC<MetricProps> = ({ icon, value, label, sub, accent }) => (
  <Card background={CARD_BG} borderColor={CARD_BORDER} radius={16} padding={16} gap={4} style={metricStyles.cardBox}>
    <View style={metricStyles.icon}><GlassIcon icon={icon} color={accent} size={36} /></View>
    <View style={metricStyles.valueRow}>
      <Text style={[metricStyles.value, { color: accent }]}>{value}</Text>
      {sub && <Text style={metricStyles.sub}>{sub}</Text>}
    </View>
    <Text style={metricStyles.label}>{label}</Text>
  </Card>
);

export const MetricsGrid: React.FC<{ report: BodyScanReport }> = ({ report }) => {
  const { t } = useTranslation();
  const metabolicAge = report.metabolicAge;
  return (
    <View style={styles.grid}>
      <MetricCard icon={Drop} value={`${report.bodyWaterPercentage}%`} label={t('scanResult.bodyWater')} accent={palette.info[400]} />
      <MetricCard icon={HandFist} value={`${report.muscleMassKg} kg`} label={t('scanResult.muscleMass')} accent={palette.success[400]} />
      <MetricCard icon={Bone} value={`${report.boneMassKg} kg`} label={t('scanResult.boneMass')} accent={palette.gray[300]} />
      <MetricCard
        icon={Percent}
        value={`${report.visceralFatLevel}/${VISCERAL_FAT_SCALE_MAX}`}
        label={t('scanResult.visceralFat')}
        accent={visceralFatColor(report.visceralFatLevel)}
      />
      <MetricCard icon={Fire} value={`${report.bmr.toLocaleString()}`} label={t('scanResult.bmr')} sub="kcal/day" accent={palette.brand[400]} />
      {metabolicAge != null ? (
        <MetricCard
          icon={Lightning}
          value={`${metabolicAge}`}
          sub="yrs"
          label={t('scanResult.metabolicAge')}
          accent={metabolicAge <= METABOLIC_AGE_GOOD_MAX ? palette.success[400] : palette.warning[400]}
        />
      ) : (
        <MetricCard icon={Lightning} value="—" label={t('scanResult.metabolicAge')} accent={palette.gray[400]} />
      )}
    </View>
  );
};
