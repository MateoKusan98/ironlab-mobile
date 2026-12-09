import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CaretRight } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { ScanCard } from './ScanCard';
import type { Leverages, LimbLength } from './bodyScanReport';
import { BADGE_TINT, leverageStyles, styles } from './scanResult.styles';

const LIMB_SCALE: LimbLength[] = ['short', 'average', 'long'];

const LeverageRow: React.FC<{ label: string; value: LimbLength }> = ({ label, value }) => {
  const { t } = useTranslation();
  // Highlight whichever end of the scale the athlete sits at; "average" is neutral.
  const accent = value === 'average' ? palette.gray[300] : palette.brand[400];
  return (
    <View style={leverageStyles.row}>
      <Text style={leverageStyles.rowLabel}>{label}</Text>
      <View style={leverageStyles.scale}>
        {LIMB_SCALE.map((step) => {
          const active = step === value;
          return (
            <View key={step} style={[leverageStyles.pill, active && { backgroundColor: accent + BADGE_TINT, borderColor: accent }]}>
              <Text style={[leverageStyles.pillText, active && { color: accent, fontWeight: '700' }]}>
                {t(`scanResult.limb.${step}`)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export const LeveragesCard: React.FC<{ leverages: Leverages }> = ({ leverages }) => {
  const { t } = useTranslation();
  return (
    <ScanCard>
      <View style={styles.leverageHeader}>
        <Text style={styles.sectionTitle}>{t('scanResult.leveragesTitle')}</Text>
        <Text style={styles.leverageBuild}>{leverages.build}</Text>
      </View>
      <View style={styles.leverageRows}>
        <LeverageRow label={t('scanResult.arms')} value={leverages.armLength} />
        <LeverageRow label={t('scanResult.torso')} value={leverages.torsoLength} />
        <LeverageRow label={t('scanResult.femurs')} value={leverages.femurLength} />
      </View>
      {leverages.implications.length > 0 && (
        <View style={styles.implicationList}>
          {leverages.implications.map((line, i) => (
            <View key={i} style={styles.implicationItem}>
              <InlineIcon icon={CaretRight} style={styles.implicationBullet} />
              <Text style={styles.implicationText}>{line}</Text>
            </View>
          ))}
        </View>
      )}
    </ScanCard>
  );
};
