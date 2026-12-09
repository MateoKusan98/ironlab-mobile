import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GenderFemale, GenderIntersex, GenderMale } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { Button } from '../../../components/ui/Button';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { KeyboardAwareScreen } from '../../../components/ui/KeyboardAwareScreen';
import { WizardTopNav } from './WizardTopNav';
import { GENDERS, Gender, OTHER_GENDER_MAX_LENGTH } from './profileSetup';
import type { ProfileSetup } from './useProfileSetup';
import { styles } from './profileSetup.styles';

const GENDER_ICONS: Record<Gender, Icon> = { Male: GenderMale, Female: GenderFemale, Other: GenderIntersex };

export const GenderStep: React.FC<{ setup: ProfileSetup }> = ({ setup }) => {
  const { t } = useTranslation();
  const { gender, otherGenderText } = setup;
  return (
    <KeyboardAwareScreen style={styles.container}>
      <WizardTopNav step="Gender" onBack={setup.prevStep} onSkip={setup.nextStep} />
      <View style={styles.stepContent}>
        <Text style={styles.titleBig}>{t('setup.whatsGender')}</Text>
        <Text style={[styles.subtitle, styles.genderSubtitle]}>{t('setup.genderRegulatory')}</Text>

        {GENDERS.map((g) => (
          <TouchableOpacity
            accessibilityRole="button"
            key={g}
            style={[styles.radioOption, gender === g && styles.radioOptionSelected]}
            onPress={() => setup.setGender(g)}
          >
            <View style={styles.radioRow}>
              <View style={styles.radioLabelRow}>
                <InlineIcon icon={GENDER_ICONS[g]} style={styles.radioIcon} />
                <Text style={styles.radioLabel}>I am {g}</Text>
              </View>
              <View style={[styles.radioCircle, gender === g && styles.radioCircleActive]}>
                {gender === g && <View style={styles.radioInnerCircle} />}
              </View>
            </View>
            {g === 'Other' && gender === 'Other' && (
              <View style={styles.genderInputWrap}>
                <TextInput
                  style={styles.genderInput}
                  placeholder="Axionis - cosmic energy..."
                  placeholderTextColor={palette.gray[500]}
                  value={otherGenderText}
                  onChangeText={setup.setOtherGenderText}
                  maxLength={OTHER_GENDER_MAX_LENGTH}
                  multiline
                />
                <Text style={styles.charCount}>{otherGenderText.length}/{OTHER_GENDER_MAX_LENGTH}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
        <Button label={t('setup.continueBtn')} onPress={setup.nextStep} variant="solid" color="brand" style={styles.genderContinue} />
        <Button label={t('setup.preferNotToSay')} onPress={setup.nextStep} variant="outline" color="brand" />
      </View>
    </KeyboardAwareScreen>
  );
};
