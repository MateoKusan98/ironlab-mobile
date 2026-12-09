import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Robot, CaretLeft } from 'phosphor-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { CoachPreferences } from '../../services/ai-coach.service';
import { InlineIcon } from '../../components/ui/InlineIcon';
import { SetupMode } from './setup/setupOptions';
import { useStepProgress } from './setup/useStepProgress';
import { ModeStep, TimeStep, DurationStep, IntensityStep } from './setup/SetupSteps';
import { styles } from './setup/aiCoachSetup.styles';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AICoachSetup'>;
};

const TOTAL_STEPS = 4;
const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };
const DEFAULT_PREFS: Omit<CoachPreferences, 'priority'> = { timeSlot: 'morning', duration: 45, intensity: 3 };

/** The four quick questions before the full AI-coach questionnaire. */
export const AICoachSetupScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { step, isLast, next, back, progressWidth } = useStepProgress(TOTAL_STEPS);
  const [mode, setMode] = useState<SetupMode>('easy');
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const setPref = <K extends keyof typeof prefs>(key: K) => (value: (typeof prefs)[K]) =>
    setPrefs((p) => ({ ...p, [key]: value }));

  const handleFinish = () => {
    const express = mode === 'easy';
    navigation.replace('AICoachExtendedSetup', {
      preferences: prefs,
      express,
      // Easy Mode never asks experience, so seed 'novice' — the per-session linear
      // tier that captures newbie gains (fast, visible early progress). The coach
      // auto-promotes them up the ladder as they progress. Advanced Mode asks in the full flow.
      experienceLevel: express ? 'novice' : undefined,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={step > 0 ? back : () => navigation.goBack()}
          hitSlop={HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel={t('a11y.back', { defaultValue: 'Go back' })}
        >
          <InlineIcon icon={CaretLeft} style={styles.backBtn} />
        </TouchableOpacity>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <TouchableOpacity accessibilityRole="button" onPress={handleFinish}>
          <Text style={styles.skipBtn}>{t('aiCoachSetup.skip')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.logo}>
        <InlineIcon icon={Robot} style={styles.logoIcon} />
      </View>

      {step === 0 && <ModeStep value={mode} onChange={setMode} />}
      {step === 1 && <TimeStep value={prefs.timeSlot} onChange={setPref('timeSlot')} />}
      {step === 2 && <DurationStep value={prefs.duration} onChange={setPref('duration')} />}
      {step === 3 && <IntensityStep value={prefs.intensity} onChange={setPref('intensity')} />}

      <View style={styles.footer}>
        <TouchableOpacity accessibilityRole="button" style={styles.continueBtn} onPress={isLast ? handleFinish : next}>
          <Text style={styles.continueBtnText}>{isLast ? t('aiCoachSetup.meetBtn') : t('aiCoachSetup.continueBtn')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
