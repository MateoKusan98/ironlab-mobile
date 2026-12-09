import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StepShell } from './StepShell';
import { Stepper } from './Stepper';
import { activityHintKey } from './nutritionOptions';
import { styles } from './nutritionSetup.styles';

const MAX_TRAINING_DAYS = 7;

type Props = { days: number; onChange: (days: number) => void; onContinue: () => void };

export const TrainingStep: React.FC<Props> = ({ days, onChange, onContinue }) => {
  const { t } = useTranslation();
  return (
    <StepShell title={t('nutritionSetup.trainingTitle')} onContinue={onContinue}>
      <View style={styles.caloriesInputContainer}>
        <Text style={styles.caloriesUnit}>{t('nutritionSetup.daysPerWeek')}</Text>
        <Stepper
          value={days}
          onDecrease={() => onChange(Math.max(0, days - 1))}
          onIncrease={() => onChange(Math.min(MAX_TRAINING_DAYS, days + 1))}
          decreaseLabel={t('a11y.decreaseTrainingDays', { defaultValue: 'One fewer training day' })}
          increaseLabel={t('a11y.increaseTrainingDays', { defaultValue: 'One more training day' })}
        />
        <Text style={styles.adaptNote}>{t(activityHintKey(days))}</Text>
      </View>
    </StepShell>
  );
};
