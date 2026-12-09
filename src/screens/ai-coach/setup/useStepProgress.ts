import { useState } from 'react';
import { Animated } from 'react-native';

const PROGRESS_ANIM_MS = 300;

/** Current step plus an animated 0–100% width for the top bar, which counts the step you are on. */
export function useStepProgress(totalSteps: number) {
  const [step, setStep] = useState(0);
  const [progress] = useState(() => new Animated.Value(1 / totalSteps));

  const goTo = (next: number) => {
    Animated.timing(progress, {
      toValue: (next + 1) / totalSteps,
      duration: PROGRESS_ANIM_MS,
      // Animates `width`, which the native driver cannot.
      useNativeDriver: false,
    }).start();
    setStep(next);
  };

  const progressWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return { step, isLast: step === totalSteps - 1, next: () => goTo(step + 1), back: () => goTo(step - 1), progressWidth };
}
