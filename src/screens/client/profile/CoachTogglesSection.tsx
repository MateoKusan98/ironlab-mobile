import React, { useEffect, useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ForkKnife, Pill } from 'phosphor-react-native';
import { aiCoachService } from '../../../services/ai-coach.service';
import { palette } from '../../../theme';
import { cardStyles } from './profileCard.styles';
import { ToggleRow } from './ToggleRow';
import { CREATINE_ENABLED_KEY } from '../creatine/creatineStorage';

/** Whether the coach reads food logs; optimistic, rolls back if the server refuses. */
function useNutritionTracking() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    aiCoachService.getProfile()
      .then((profile) => {
        if (profile && profile.nutritionTrackingEnabled !== undefined) {
          setEnabled(profile.nutritionTrackingEnabled !== false);
        }
      })
      .catch(() => {});
  }, []);

  const toggle = async (value: boolean) => {
    setEnabled(value);
    try {
      await aiCoachService.setNutritionTracking(value);
    } catch {
      setEnabled(!value);
      Alert.alert('Error', 'Could not update setting. Please try again.');
    }
  };

  return { enabled, toggle };
}

/** The daily creatine reminder is a device-local preference, not a server setting. */
function useCreatineReminder() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CREATINE_ENABLED_KEY)
      .then((val) => setEnabled(val === 'yes'))
      .catch(() => {});
  }, []);

  const toggle = async (value: boolean) => {
    setEnabled(value);
    await AsyncStorage.setItem(CREATINE_ENABLED_KEY, value ? 'yes' : 'no').catch(() => {});
  };

  return { enabled, toggle };
}

export const CoachTogglesSection: React.FC = () => {
  const { t } = useTranslation();
  const nutrition = useNutritionTracking();
  const creatine = useCreatineReminder();

  return (
    <View style={cardStyles.section}>
      <Text style={cardStyles.sectionLabel}>{t('profile.aiCoachSettings').toUpperCase()}</Text>
      <Text style={cardStyles.sectionSub}>{t('profile.aiCoachSettingsSub')}</Text>
      <ToggleRow
        icon={ForkKnife}
        title={t('profile.foodTracking')}
        sub={t('profile.foodTrackingSub')}
        value={nutrition.enabled}
        onValueChange={nutrition.toggle}
      />
      <ToggleRow
        icon={Pill}
        title={t('creatine.reminderTitle')}
        sub={t('creatine.reminderSub')}
        value={creatine.enabled}
        onValueChange={creatine.toggle}
        style={styles.dividedRow}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  dividedRow: { marginTop: 16, borderTopWidth: 1, borderTopColor: palette.gray[700], paddingTop: 16 },
});
