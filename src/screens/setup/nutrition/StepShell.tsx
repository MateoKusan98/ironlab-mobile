import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../components/ui/Button';
import { styles } from './nutritionSetup.styles';

type Props = {
  title: string;
  onContinue: () => void;
  /** Defaults to the shared "Continue" label. */
  continueLabel?: string;
  continueDisabled?: boolean;
  children: React.ReactNode;
};

/** Title on top, the step's controls, Continue pinned to the bottom — every question step. */
export const StepShell: React.FC<Props> = ({ title, onContinue, continueLabel, continueDisabled, children }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.stepContainer}>
      <View style={styles.contentTop}>
        <Text style={styles.stepTitle}>{title}</Text>
        {children}
      </View>
      <View style={styles.contentBottom}>
        <Button
          label={continueLabel ?? t('setup.continueBtn')}
          onPress={onContinue}
          style={styles.primaryBtn}
          disabled={continueDisabled}
        />
      </View>
    </View>
  );
};
