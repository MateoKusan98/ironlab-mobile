import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Trophy, CaretLeft, CaretRight } from 'phosphor-react-native';
import { theme, palette } from '../../../theme';
import type { WorkoutSession } from '../../../services/session.service';
import { loggedInUnit, unitLabel } from '../../../units/weight';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import { DAY_KEYS, WeekTotals, hasPR } from './historyWeek';
import { styles } from './history.styles';

type NavProps = { label: string; canGoForward: boolean; onBack: () => void; onForward: () => void };

export const WeekNavigator: React.FC<NavProps> = ({ label, canGoForward, onBack, onForward }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.weekNav}>
      <TouchableOpacity
        style={styles.navArrow}
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={t('history.previousWeek', { defaultValue: 'Previous week' })}
      >
        <CaretLeft size={18} weight="bold" color={theme.colors.text} />
      </TouchableOpacity>
      <Text style={styles.weekLabel}>{label}</Text>
      <TouchableOpacity
        style={[styles.navArrow, !canGoForward && styles.navArrowDisabled]}
        onPress={onForward}
        disabled={!canGoForward}
        accessibilityRole="button"
        accessibilityLabel={t('history.nextWeek', { defaultValue: 'Next week' })}
        accessibilityState={{ disabled: !canGoForward }}
      >
        <CaretRight size={18} weight="bold" color={canGoForward ? theme.colors.text : palette.gray[600]} />
      </TouchableOpacity>
    </View>
  );
};

type StripProps = { byDay: Map<number, WorkoutSession[]>; plannedDays: Set<number> };

/** Mon–Sun: filled dot = trained (count if >1, trophy on a PR day), hollow = planned. */
export const DayStrip: React.FC<StripProps> = ({ byDay, plannedDays }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.dayStrip}>
      {DAY_KEYS.map((key, idx) => {
        const daySessions = byDay.get(idx) ?? [];
        const isPrDay = daySessions.some(hasPR);
        return (
          <View key={key} style={styles.dayCell}>
            <Text style={styles.dayName}>{t(key)}</Text>
            {daySessions.length > 0 ? (
              <View style={[styles.dayDot, isPrDay && styles.dayDotPR]}>
                {isPrDay ? (
                  <Trophy size={10} weight="fill" color={palette.brand[400]} />
                ) : daySessions.length > 1 ? (
                  <Text style={styles.dayDotCount}>{daySessions.length}</Text>
                ) : null}
              </View>
            ) : plannedDays.has(idx) ? (
              <View style={styles.dayDotPlanned} />
            ) : (
              <View style={styles.dayDotEmpty} />
            )}
          </View>
        );
      })}
    </View>
  );
};

export const WeekSummary: React.FC<{ totals: WeekTotals }> = ({ totals }) => {
  const { t } = useTranslation();
  const unit = useLiftingUnit();
  const stats = [
    { value: `${totals.sessions}`, label: t('history.sessions') },
    { value: `${totals.sets}`, label: t('common.sets').toUpperCase() },
    { value: totals.volume > 0 ? `${Math.round(loggedInUnit(totals.volume, unit) / 1000)}k` : '—', label: `${t('history.vol')} (${unitLabel(unit)})` },
    { value: totals.prDays > 0 ? `${totals.prDays}` : '—', label: t('history.prDays') },
  ];
  return (
    <View style={styles.weekSummary}>
      {stats.map((s) => (
        <View key={s.label} style={styles.weekStat}>
          <Text style={styles.weekStatValue}>{s.value}</Text>
          <Text style={styles.weekStatLabel}>{s.label}</Text>
        </View>
      ))}
    </View>
  );
};
