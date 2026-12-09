import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { CaretLeft } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { ProgressBar } from '../../../components/ui/ProgressBar';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import type { ProfileStep } from './useProfileSetup';
import { styles } from './profileSetup.styles';

// Hand-tuned rather than step/total: the bar starts visibly filled after the intro
// and never reads 100% while there is still a Continue to press.
const STEP_PROGRESS: Record<Exclude<ProfileStep, 'Intro'>, number> = {
  Avatar: 12,
  Dob: 25,
  Gender: 40,
  Weight: 58,
  Height: 75,
  FitnessLevel: 90,
};
const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

type Props = { step: Exclude<ProfileStep, 'Intro'>; onBack: () => void; onSkip: () => void };

export const WizardTopNav: React.FC<Props> = ({ step, onBack, onSkip }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.stepTopNav, { paddingTop: insets.top + 12 }]}>
      <TouchableOpacity
        onPress={onBack}
        hitSlop={HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel={t('a11y.previous', { defaultValue: 'Previous' })}
      >
        <InlineIcon icon={CaretLeft} style={styles.navText} />
      </TouchableOpacity>
      <View style={styles.progressBarWrapper}>
        <ProgressBar progress={STEP_PROGRESS[step]} color={palette.brand[500]} height={6} />
      </View>
      <TouchableOpacity accessibilityRole="button" onPress={onSkip}>
        <Text style={styles.navTextSkip}>{t('common.skip')}</Text>
      </TouchableOpacity>
    </View>
  );
};
