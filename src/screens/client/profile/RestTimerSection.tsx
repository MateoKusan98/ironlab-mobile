import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { Icon } from 'phosphor-react-native';
import { Barbell, ThumbsUp, Minus } from 'phosphor-react-native';
import { useSettingsStore } from '../../../stores/settings.store';
import { theme, palette } from '../../../theme';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { cardStyles } from './profileCard.styles';

const REST_STEP = 15;
const REST_MIN = 30;
const REST_MAX = 600;

const STEPPER_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

function fmtSecs(s: number): string {
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem === 0 ? `${m} min` : `${m}:${String(rem).padStart(2, '0')}`;
}

type RestRowProps = {
  icon: Icon;
  title: string;
  sub: string;
  seconds: number;
  onChange: (seconds: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
  style?: StyleProp<ViewStyle>;
};

const RestRow: React.FC<RestRowProps> = ({ icon: IconCmp, title, sub, seconds, onChange, decreaseLabel, increaseLabel, style }) => {
  const atMin = seconds <= REST_MIN;
  const atMax = seconds >= REST_MAX;
  return (
    <View style={[styles.restRow, style]}>
      <View style={styles.restRowLeft}>
        <IconCmp size={22} weight="bold" color={palette.brand[400]} />
        <View>
          <Text style={styles.restRowTitle}>{title}</Text>
          <Text style={styles.restRowSub}>{sub}</Text>
        </View>
      </View>
      <View style={styles.restStepper}>
        <TouchableOpacity
          style={[styles.stepBtn, atMin && styles.stepBtnDisabled]}
          onPress={() => onChange(Math.max(REST_MIN, seconds - REST_STEP))}
          disabled={atMin}
          hitSlop={STEPPER_HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel={decreaseLabel}
        >
          <InlineIcon icon={Minus} style={styles.stepBtnText} />
        </TouchableOpacity>
        <Text style={styles.stepValue}>{fmtSecs(seconds)}</Text>
        <TouchableOpacity
          style={[styles.stepBtn, atMax && styles.stepBtnDisabled]}
          onPress={() => onChange(Math.min(REST_MAX, seconds + REST_STEP))}
          disabled={atMax}
          hitSlop={STEPPER_HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel={increaseLabel}
        >
          <Text style={styles.stepBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

/** Default rest between sets, separately for compound and isolation lifts. */
export const RestTimerSection: React.FC = () => {
  const { t } = useTranslation();
  const { compoundRestSecs, isolationRestSecs, setCompoundRestSecs, setIsolationRestSecs } = useSettingsStore();

  return (
    <View style={cardStyles.section}>
      <Text style={cardStyles.sectionLabel}>{t('profile.restTimer').toUpperCase()}</Text>
      <Text style={cardStyles.sectionSub}>{t('profile.restTimerSub')}</Text>
      <RestRow
        icon={Barbell}
        title={t('profile.compound')}
        sub={t('profile.compoundSub')}
        seconds={compoundRestSecs}
        onChange={setCompoundRestSecs}
        decreaseLabel={t('profile.decreaseCompoundRest', { defaultValue: 'Less rest between compound sets' })}
        increaseLabel={t('profile.increaseCompoundRest', { defaultValue: 'More rest between compound sets' })}
      />
      <RestRow
        icon={ThumbsUp}
        title={t('profile.isolation')}
        sub={t('profile.isolationSub')}
        seconds={isolationRestSecs}
        onChange={setIsolationRestSecs}
        decreaseLabel={t('profile.decreaseIsolationRest', { defaultValue: 'Less rest between isolation sets' })}
        increaseLabel={t('profile.increaseIsolationRest', { defaultValue: 'More rest between isolation sets' })}
        style={styles.lastRow}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  restRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.gray[700],
    marginBottom: 4,
  },
  lastRow: { marginBottom: 0 },
  restRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  restRowTitle: { fontSize: 14, fontWeight: '700', color: theme.colors.text },
  restRowSub: { fontSize: 11, color: palette.gray[400], marginTop: 1 },
  restStepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: theme.glass.fillStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: { opacity: 0.35 },
  stepBtnText: { fontSize: 18, fontWeight: '700', color: theme.colors.text, lineHeight: 22 },
  stepValue: { fontSize: 14, fontWeight: '700', color: palette.brand[400], minWidth: 52, textAlign: 'center' },
});
