import React, { useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Pill } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { localDateStr } from '../../../utils/localDate';
import { CREATINE_ENABLED_KEY, CREATINE_DATE_KEY } from '../creatine/creatineStorage';
import { useSlideUpSheet } from './useSlideUpSheet';
import { ConfirmSheet } from './ConfirmSheet';

type Mode = 'setup' | 'daily';

/**
 * On every Home focus: ask once whether the athlete takes creatine, then (if yes)
 * ask daily until today's dose is confirmed.
 */
export const CreatineReminderSheet: React.FC = () => {
  const { t } = useTranslation();
  const today = localDateStr();
  const sheet = useSlideUpSheet<Mode>();
  const { open } = sheet;

  const checkCreatine = useCallback(async () => {
    const enabled = await AsyncStorage.getItem(CREATINE_ENABLED_KEY).catch(() => null);
    if (enabled === null) {
      open('setup');
    } else if (enabled === 'yes') {
      const taken = await AsyncStorage.getItem(CREATINE_DATE_KEY).catch(() => null);
      if (taken !== today) open('daily');
    }
  }, [today, open]);

  useFocusEffect(useCallback(() => { checkCreatine(); }, [checkCreatine]));

  const answerSetupYes = async () => {
    await AsyncStorage.setItem(CREATINE_ENABLED_KEY, 'yes').catch(() => {});
    const taken = await AsyncStorage.getItem(CREATINE_DATE_KEY).catch(() => null);
    sheet.close(taken !== today ? () => open('daily') : undefined);
  };

  const answerSetupNo = async () => {
    await AsyncStorage.setItem(CREATINE_ENABLED_KEY, 'no').catch(() => {});
    sheet.close();
  };

  const confirmTaken = async () => {
    await AsyncStorage.setItem(CREATINE_DATE_KEY, today).catch(() => {});
    sheet.close();
  };

  const notYet = () => sheet.close();

  const copy = sheet.content === 'setup'
    ? {
        title: t('creatine.setupTitle'),
        subtitle: t('creatine.setupSubtitle'),
        confirmLabel: t('creatine.setupYes'),
        onConfirm: answerSetupYes,
        cancelLabel: t('creatine.setupNo'),
        onCancel: answerSetupNo,
      }
    : {
        title: t('creatine.question'),
        subtitle: t('creatine.subtitle'),
        confirmLabel: t('creatine.yes'),
        onConfirm: confirmTaken,
        cancelLabel: t('creatine.notYet'),
        onCancel: notYet,
      };

  return (
    <ConfirmSheet
      visible={sheet.content !== null}
      translateY={sheet.translateY}
      onRequestClose={notYet}
      icon={<Pill size={36} weight="fill" color={palette.brand[400]} />}
      copy={copy}
    />
  );
};
