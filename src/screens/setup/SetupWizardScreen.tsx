import React from 'react';
import { View } from 'react-native';
import { useProfileSetup, ProfileSetup } from './profile/useProfileSetup';
import { useAvatarUpload, AvatarUpload } from './profile/useAvatarUpload';
import { IntroStep } from './profile/IntroStep';
import { AvatarStep } from './profile/AvatarStep';
import { DobStep } from './profile/DobStep';
import { GenderStep } from './profile/GenderStep';
import { WeightStep, HeightStep } from './profile/BodyMetricSteps';
import { FitnessLevelStep } from './profile/FitnessLevelStep';
import { styles } from './profile/profileSetup.styles';

const CurrentStep: React.FC<{ setup: ProfileSetup; upload: AvatarUpload }> = ({ setup, upload }) => {
  switch (setup.currentStep) {
    case 'Intro': return <IntroStep onReady={setup.nextStep} />;
    case 'Avatar': return <AvatarStep upload={upload} onBack={setup.prevStep} onSkip={setup.nextStep} />;
    case 'Dob': return <DobStep setup={setup} />;
    case 'Gender': return <GenderStep setup={setup} />;
    case 'Weight': return <WeightStep setup={setup} />;
    case 'Height': return <HeightStep setup={setup} />;
    case 'FitnessLevel': return <FitnessLevelStep setup={setup} />;
  }
};

/** First-run profile basics: date of birth, gender, body metrics, fitness level. */
export const SetupWizardScreen: React.FC = () => {
  const setup = useProfileSetup();
  // A finished (or failed) upload advances the wizard, so the hook lives beside it.
  const upload = useAvatarUpload(setup.nextStep);
  return (
    <View style={styles.container}>
      <CurrentStep setup={setup} upload={upload} />
    </View>
  );
};
