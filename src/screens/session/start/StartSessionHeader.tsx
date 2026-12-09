import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Trophy, ChartBar } from 'phosphor-react-native';
import { LANGUAGE_LOCALES, safeLocaleDateString } from '../../../i18n';
import { useSettingsStore } from '../../../stores/settings.store';
import { palette } from '../../../theme';
import { PlanPreview } from './usePlanPreview';
import { styles } from './startSession.styles';

// Compact "X weeks out" chip for a set competition / PR-test date. Mirrors the
// urgency thresholds of the plan screen's CompBanner (≤2 weeks critical, ≤6 high).
const CompCountdown: React.FC<{ date: string; type: string | null }> = ({ date, type }) => {
  const weeks = Math.ceil((new Date(date).getTime() - Date.now()) / (7 * 86_400_000));
  if (weeks < 0) return null; // date has passed — nothing useful to count down to
  const critical = weeks <= 2;
  const Icon = type === 'pr_test' ? ChartBar : Trophy;
  return (
    <View style={[styles.compBadge, critical && styles.compBadgeCritical]}>
      <Icon size={12} weight="fill" color={critical ? palette.error[400] : palette.warning[400]} />
      <Text style={[styles.compBadgeText, critical && styles.compBadgeTextCritical]}>
        {weeks <= 0
          ? (type === 'pr_test' ? 'PR test week' : 'Comp week')
          : `${type === 'pr_test' ? 'PR test' : 'Comp'} in ${weeks}w`}
      </Text>
    </View>
  );
};

type Props = { step: 1 | 2; cycleInfo: PlanPreview['cycleInfo']; comp: PlanPreview['comp'] };

/** Fixed header — outside the scroll view so it never scrolls away. */
export const StartSessionHeader: React.FC<Props> = ({ step, cycleInfo, comp }) => {
  const { t } = useTranslation();
  const locale = LANGUAGE_LOCALES[useSettingsStore((s) => s.language)] ?? 'en-US';
  return (
    <View style={styles.header}>
      <Text style={styles.title}>{step === 1 ? t('session.readinessCheck') : t('session.todaysWorkout')}</Text>
      <View style={styles.subtitleRow}>
        <Text style={styles.subtitle}>
          {safeLocaleDateString(new Date(), locale, { weekday: 'long', month: 'long', day: 'numeric' })}
        </Text>
        {step === 2 && cycleInfo && (
          <View style={styles.cycleBadge}>
            <Text style={styles.cycleBadgeText}>
              {t('session.weekBadge', { week: cycleInfo.week, session: cycleInfo.session, total: cycleInfo.total })}
            </Text>
          </View>
        )}
        {step === 2 && comp && <CompCountdown date={comp.date} type={comp.type} />}
      </View>
      <View style={styles.stepRow}>
        <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]} />
        <View style={styles.stepLine} />
        <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]} />
      </View>
    </View>
  );
};
