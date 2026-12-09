import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Pause } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { Button } from '../../../components/ui/Button';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { WizardTopNav } from './WizardTopNav';
import type { ProfileSetup } from './useProfileSetup';
import { styles } from './profileSetup.styles';

const LEVELS = [
  { titleKey: 'setup.levelBeginner', descKey: 'setup.descBeginner', color: palette.error[500] },
  { titleKey: 'setup.levelActive', descKey: 'setup.descActive', color: palette.brand[500] },
  { titleKey: 'setup.levelFit', descKey: 'setup.descFit', color: palette.warning[400] },
  { titleKey: 'setup.levelAthletic', descKey: 'setup.descAthletic', color: palette.lime[500] },
  { titleKey: 'setup.levelElite', descKey: 'setup.descElite', color: palette.lime[500] },
];

/** Five segments filled up to the chosen level, each in its own level's colour. */
const LevelBar: React.FC<{ level: number; onChange: (level: number) => void }> = ({ level, onChange }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.sliderWrapper}>
      <View style={styles.sliderBarBackground}>
        {LEVELS.map((l, i) => (
          <TouchableOpacity
            key={l.titleKey}
            accessibilityRole="adjustable"
            accessibilityLabel={t('setup.fitnessLevel', { defaultValue: 'Fitness level' })}
            accessibilityState={{ selected: level === i }}
            accessibilityValue={{ min: 0, max: LEVELS.length - 1, now: i }}
            style={[styles.sliderSegment, { backgroundColor: level >= i ? l.color : palette.gray[800] }]}
            onPress={() => onChange(i)}
          >
            {level === i && (
              <View style={styles.sliderThumbLocal}>
                <InlineIcon icon={Pause} style={styles.thumbIcon} />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export const FitnessLevelStep: React.FC<{ setup: ProfileSetup }> = ({ setup }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const level = LEVELS[setup.fitnessLevel];
  return (
    <View style={styles.container}>
      <WizardTopNav step="FitnessLevel" onBack={setup.prevStep} onSkip={setup.nextStep} />
      <View style={styles.stepContentFlex}>
        <ScrollView style={styles.stepScroll} contentContainerStyle={styles.stepScrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.titleBig}>{t('setup.fitnessLevel')}</Text>
          <Text style={styles.levelIndicator}>LEVEL {setup.fitnessLevel + 1}</Text>
          <LevelBar level={setup.fitnessLevel} onChange={setup.setFitnessLevel} />
          <View style={styles.fitnessSummary}>
            <Text style={styles.fitnessTitle}>{t(level.titleKey)}</Text>
            <Text style={styles.fitnessDesc}>{t(level.descKey)}</Text>
            <Text style={styles.dragHint}>{t('setup.dragToAdjust')}</Text>
          </View>
        </ScrollView>
        <View style={[styles.stepFooter, { paddingBottom: insets.bottom + 16 }]}>
          <Button label={t('setup.continueBtn')} onPress={setup.nextStep} variant="solid" color="brand" />
        </View>
      </View>
    </View>
  );
};
