import { useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../../stores/auth.store';
import { usersService } from '../../../services/users.service';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { DobSelection, dobToIsoDate, genderToSave } from './profileSetup';

export const PROFILE_STEPS = ['Intro', 'Avatar', 'Dob', 'Gender', 'Weight', 'Height', 'FitnessLevel'] as const;
export type ProfileStep = (typeof PROFILE_STEPS)[number];

// The wheels open on these; every step is skippable, so they are also what an
// athlete who skips through gets saved with.
const DEFAULT_DOB: DobSelection = { month: 'Sep', day: 8, year: 2001 };
const DEFAULT_WEIGHT = 140;
const DEFAULT_HEIGHT_CM = 162;
const DEFAULT_FITNESS_LEVEL = 4;

export function useProfileSetup() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const setUser = useAuthStore((s) => s.setUser);
  const [step, setStep] = useState(0);
  const [dob, setDob] = useState<DobSelection>(DEFAULT_DOB);
  const [gender, setGender] = useState<string>('Other');
  const [otherGenderText, setOtherGenderText] = useState('');
  const [weight, setWeight] = useState(DEFAULT_WEIGHT);
  const [height, setHeight] = useState(DEFAULT_HEIGHT_CM);
  const [fitnessLevel, setFitnessLevel] = useState(DEFAULT_FITNESS_LEVEL);
  const [unit, setUnit] = useState<'lbs' | 'kg'>('lbs');
  const [heightUnit, setHeightUnit] = useState<'cm' | 'inch'>('cm');

  const completeSetup = async () => {
    try {
      const updatedUser = await usersService.updateProfile({
        dob: dobToIsoDate(dob),
        gender: genderToSave(gender, otherGenderText),
        weight,
        weightUnit: unit,
        height,
        heightUnit,
        fitnessLevel,
        isSetupComplete: true,
      });
      // Persist updated user in the auth store so AppNavigator reroutes to ClientApp
      await setUser(updatedUser);
      navigation.replace('ClientApp');
    } catch (err) {
      Alert.alert(t('common.error'), t('setup.saveError'));
      console.error('completeSetup error:', err);
    }
  };

  const nextStep = () => {
    if (step < PROFILE_STEPS.length - 1) setStep(step + 1);
    else completeSetup();
  };

  const prevStep = () => {
    if (step > 0) setStep(step - 1);
  };

  return {
    currentStep: PROFILE_STEPS[step],
    nextStep, prevStep,
    dob, setDob,
    gender, setGender, otherGenderText, setOtherGenderText,
    weight, setWeight, unit, setUnit,
    height, setHeight, heightUnit, setHeightUnit,
    fitnessLevel, setFitnessLevel,
  };
}

export type ProfileSetup = ReturnType<typeof useProfileSetup>;
