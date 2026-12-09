import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNutritionSetup, NutritionSetup } from './nutrition/useNutritionSetup';
import { IntroStep } from './nutrition/IntroStep';
import { PreferencesStep, AllergiesStep, SnackingStep, GoalStep } from './nutrition/ChoiceSteps';
import { TrainingStep } from './nutrition/TrainingStep';
import { CaloriesStep } from './nutrition/CaloriesStep';
import { styles } from './nutrition/nutritionSetup.styles';

const CurrentStep: React.FC<{ setup: NutritionSetup }> = ({ setup }) => {
  const next = setup.nextStep;
  switch (setup.currentStep) {
    case 'Intro':
      return <IntroStep onStart={next} />;
    case 'Preferences':
      return <PreferencesStep value={setup.dietaryPreference} onChange={setup.setDietaryPreference} onContinue={next} />;
    case 'Allergies':
      return <AllergiesStep selected={setup.allergies} onToggle={setup.toggleAllergy} onContinue={next} />;
    case 'Snacking':
      return <SnackingStep value={setup.snackingFrequency} onChange={setup.setSnackingFrequency} onContinue={next} />;
    case 'Goal':
      return <GoalStep value={setup.goal} onChange={setup.setGoal} onContinue={next} />;
    case 'Training':
      return <TrainingStep days={setup.trainingDaysPerWeek} onChange={setup.setTrainingDaysPerWeek} onContinue={next} />;
    case 'Calories':
      return <CaloriesStep setup={setup} />;
  }
};

export const NutritionSetupWizard: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const setup = useNutritionSetup(onComplete);
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${setup.progress * 100}%` }]} />
      </View>
      <CurrentStep setup={setup} />
    </SafeAreaView>
  );
};
