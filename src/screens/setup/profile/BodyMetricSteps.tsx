import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../components/ui/Button';
import { WizardTopNav } from './WizardTopNav';
import { WheelPicker } from './pickers/WheelPicker';
import { RulerPicker } from './pickers/RulerPicker';
import { BODY_WEIGHT_RANGE, HEIGHT_RANGE, range } from './profileSetup';
import type { ProfileSetup } from './useProfileSetup';
import { styles } from './profileSetup.styles';

const HEIGHT_ITEM_HEIGHT = 80;
const HEIGHTS = range(HEIGHT_RANGE.min, HEIGHT_RANGE.max);

function UnitToggle<U extends string>({ units, value, onChange }: { units: U[]; value: U; onChange: (u: U) => void }) {
  return (
    <View style={styles.unitToggle}>
      {units.map((u) => (
        <TouchableOpacity
          accessibilityRole="button"
          key={u}
          style={[styles.unitBtn, value === u && styles.unitBtnActive]}
          onPress={() => onChange(u)}
        >
          <Text style={[styles.unitText, value === u && styles.unitTextActive]}>{u}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export const WeightStep: React.FC<{ setup: ProfileSetup }> = ({ setup }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <WizardTopNav step="Weight" onBack={setup.prevStep} onSkip={setup.nextStep} />
      <View style={styles.stepContent}>
        <Text style={styles.titleBig}>{t('setup.whatsWeight')}</Text>
        <UnitToggle units={['lbs', 'kg']} value={setup.unit} onChange={setup.setUnit} />
        <View style={styles.valueDisplay}>
          <Text style={styles.valueLarge}>{setup.weight}</Text>
          <Text style={styles.valueUnit}>{setup.unit}</Text>
        </View>
        <RulerPicker min={BODY_WEIGHT_RANGE.min} max={BODY_WEIGHT_RANGE.max} value={setup.weight} onValueChange={setup.setWeight} />
        <Button label={t('setup.continueBtn')} onPress={setup.nextStep} variant="solid" color="brand" style={styles.rulerContinue} />
      </View>
    </View>
  );
};

export const HeightStep: React.FC<{ setup: ProfileSetup }> = ({ setup }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <WizardTopNav step="Height" onBack={setup.prevStep} onSkip={setup.nextStep} />
      <View style={styles.stepContent}>
        <Text style={styles.titleBig}>{t('setup.whatsHeight')}</Text>
        <UnitToggle units={['cm', 'inch']} value={setup.heightUnit} onChange={setup.setHeightUnit} />
        <View style={styles.heightWheel}>
          <WheelPicker
            data={HEIGHTS}
            defaultValue={setup.height}
            onValueChange={(v) => setup.setHeight(v as number)}
            itemHeight={HEIGHT_ITEM_HEIGHT}
          />
        </View>
        <Button label={t('setup.continueBtn')} onPress={setup.nextStep} variant="solid" color="brand" />
      </View>
    </View>
  );
};
