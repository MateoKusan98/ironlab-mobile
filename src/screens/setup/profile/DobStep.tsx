import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Cake } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { Button } from '../../../components/ui/Button';
import { WizardTopNav } from './WizardTopNav';
import { WheelPicker, wheelStyles } from './pickers/WheelPicker';
import { BIRTH_YEAR_RANGE, MONTHS, dobAge, range } from './profileSetup';
import type { ProfileSetup } from './useProfileSetup';
import { styles } from './profileSetup.styles';

// Larger than the wheel default: three narrow columns need the extra legibility.
const DOB_ITEM_HEIGHT = 70;
const DAYS = range(1, 31);
const YEARS = range(BIRTH_YEAR_RANGE.min, BIRTH_YEAR_RANGE.max);

export const DobStep: React.FC<{ setup: ProfileSetup }> = ({ setup }) => {
  const { t } = useTranslation();
  const { dob, setDob } = setup;
  return (
    <View style={styles.container}>
      <WizardTopNav step="Dob" onBack={setup.prevStep} onSkip={setup.nextStep} />
      <View style={styles.stepContent}>
        <Text style={styles.titleBig}>{t('setup.whenBorn')}</Text>

        <View style={styles.dobWheels}>
          <View style={[wheelStyles.highlight, styles.dobHighlight, { height: DOB_ITEM_HEIGHT, top: DOB_ITEM_HEIGHT }]} />
          <View style={styles.dobWheelRow}>
            <View style={styles.dobMonthColumn}>
              <WheelPicker
                data={MONTHS}
                defaultValue={dob.month}
                onValueChange={(v) => setDob({ ...dob, month: v as string })}
                itemHeight={DOB_ITEM_HEIGHT}
                hideHighlight
              />
            </View>
            <View style={styles.dobColumn}>
              <WheelPicker
                data={DAYS}
                defaultValue={dob.day}
                onValueChange={(v) => setDob({ ...dob, day: v as number })}
                itemHeight={DOB_ITEM_HEIGHT}
                hideHighlight
              />
            </View>
            <View style={styles.dobColumn}>
              <WheelPicker
                data={YEARS}
                defaultValue={dob.year}
                onValueChange={(v) => setDob({ ...dob, year: v as number })}
                itemHeight={DOB_ITEM_HEIGHT}
                hideHighlight
              />
            </View>
          </View>
        </View>

        <View style={styles.ageRow}>
          <Cake size={18} color={palette.gray[400]} style={styles.ageIcon} />
          <Text style={styles.ageText}>{t('setup.yearsOfAge', { age: dobAge(dob) })}</Text>
        </View>

        <View style={styles.padded}>
          <Button label={t('setup.continueBtn')} onPress={setup.nextStep} variant="solid" color="brand" />
        </View>
      </View>
    </View>
  );
};
