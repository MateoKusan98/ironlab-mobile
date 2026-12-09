import React from 'react';
import { Animated } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Moon, FastForward } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { ConfirmSheet } from './ConfirmSheet';
import { dayLabel } from './dayLabel';

/**
 * 'early' = train on a rest day (pull the next session forward);
 * 'skip'  = skip the upcoming scheduled day and do the one after it.
 */
export type ScheduleShift = { kind: 'early' | 'skip'; day: string };

type Props = {
  shift: ScheduleShift | null;
  translateY: Animated.Value;
  onConfirm: (kind: ScheduleShift['kind']) => void;
  onCancel: () => void;
};

export const ScheduleShiftSheet: React.FC<Props> = ({ shift, translateY, onConfirm, onCancel }) => {
  const { t } = useTranslation();
  const cancelLabel = t('common.cancel', { defaultValue: 'Cancel' });

  const copy = !shift ? undefined : shift.kind === 'early'
    ? {
        title: t('home.trainEarly.title', { defaultValue: "Today's a rest day" }),
        subtitle: t('home.trainEarly.body', { defaultValue: "This pulls {{day}}'s session forward. Train now?", day: dayLabel(shift.day) }),
        confirmLabel: t('home.trainEarly.confirm', { defaultValue: 'Train now' }),
        onConfirm: () => onConfirm('early'),
        cancelLabel,
        onCancel,
      }
    : {
        title: t('home.skipAhead.title', { defaultValue: "Skip today's session?" }),
        subtitle: t('home.skipAhead.body', { defaultValue: "You'll do {{day}}'s workout instead.", day: dayLabel(shift.day) }),
        confirmLabel: t('home.skipAhead.confirm', { defaultValue: 'Do {{day}} instead', day: dayLabel(shift.day) }),
        onConfirm: () => onConfirm('skip'),
        cancelLabel,
        onCancel,
      };

  return (
    <ConfirmSheet
      visible={shift !== null}
      translateY={translateY}
      onRequestClose={onCancel}
      icon={shift?.kind === 'early'
        ? <Moon size={36} weight="fill" color={palette.brand[400]} />
        : <FastForward size={36} weight="fill" color={palette.brand[400]} />}
      copy={copy}
    />
  );
};
