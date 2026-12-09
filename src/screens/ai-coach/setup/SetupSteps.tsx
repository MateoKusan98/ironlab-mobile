import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Star } from 'phosphor-react-native';
import { IconText } from '../../../components/ui/InlineIcon';
import { GlassIcon } from '../../../components/ui/GlassIcon';
import type { CoachPreferences } from '../../../services/ai-coach.service';
import { ArcSlider } from './ArcSlider';
import { DurationWheel } from './DurationWheel';
import { DURATIONS, INTENSITY_LABELS, MODE_OPTIONS, SetupMode, TIME_OPTIONS } from './setupOptions';
import { styles } from './aiCoachSetup.styles';

type Choice<T> = { value: T; onChange: (value: T) => void };

const Radio: React.FC<{ selected: boolean }> = ({ selected }) => (
  <View style={[styles.radio, selected && styles.radioSelected]}>
    {selected && <View style={styles.radioInner} />}
  </View>
);

export const ModeStep: React.FC<Choice<SetupMode>> = ({ value, onChange }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.question}>{t('aiCoachSetup.questionMode')}</Text>
      <View style={styles.optionList}>
        {MODE_OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <TouchableOpacity
              accessibilityRole="button"
              key={opt.value}
              style={[styles.modeCard, selected && styles.optionCardSelected]}
              onPress={() => onChange(opt.value)}
            >
              <View style={styles.modeTopRow}>
                <GlassIcon icon={opt.icon} size={44} />
                <Text style={[styles.modeTitle, selected && styles.optionLabelSelected]}>{t(opt.titleKey)}</Text>
                <Radio selected={selected} />
              </View>
              {opt.badgeKey && (
                <View style={styles.modeBadge}>
                  <IconText icon={Star} style={styles.modeBadgeText}>{t(opt.badgeKey)}</IconText>
                </View>
              )}
              <Text style={styles.modeSub}>{t(opt.subKey)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export const TimeStep: React.FC<Choice<CoachPreferences['timeSlot']>> = ({ value, onChange }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.question}>{t('aiCoachSetup.questionTime')}</Text>
      <View style={styles.optionList}>
        {TIME_OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <TouchableOpacity
              accessibilityRole="button"
              key={opt.value}
              style={[styles.optionCard, selected && styles.optionCardSelected]}
              onPress={() => onChange(opt.value)}
            >
              <View>
                <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{t(opt.labelKey)}</Text>
                <Text style={styles.optionSub}>{t(opt.subKey)}</Text>
              </View>
              <Radio selected={selected} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export const DurationStep: React.FC<Choice<number>> = ({ value, onChange }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.question}>{t('aiCoachSetup.questionDuration')}</Text>
      <DurationWheel data={DURATIONS} value={value} onValueChange={onChange} />
      <Text style={styles.durationCaption}>{t('aiCoachSetup.durationCaption', { minutes: value })}</Text>
    </View>
  );
};

export const IntensityStep: React.FC<Choice<number>> = ({ value, onChange }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.stepContainer}>
      <Text style={[styles.question, styles.questionCompact]}>{t('aiCoachSetup.questionIntensity')}</Text>
      <View style={styles.intensityInfo}>
        <Text style={styles.intensityInfoText}>{t('aiCoachSetup.intensityExplainer')}</Text>
      </View>
      <Text style={styles.dragHint}>{t('aiCoachSetup.dragHint')}</Text>
      <View style={styles.intensityStage}>
        <ArcSlider value={value} onChange={onChange} />
        <View style={styles.intensityReadout}>
          <Text style={styles.intensityBigNum}>{value}</Text>
          <Text style={styles.intensityBigLabel}>{INTENSITY_LABELS[value - 1]}{t('aiCoachSetup.intensitySuffix')}</Text>
        </View>
      </View>
    </View>
  );
};
