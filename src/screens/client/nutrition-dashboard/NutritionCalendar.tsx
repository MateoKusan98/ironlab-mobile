import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme, palette } from '../../../theme';
import { CalendarDay } from '@shared';
import { SectionTitle } from './SectionTitle';
import { localMonthStr } from '../../../utils/localDate';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { CaretLeft, CaretRight } from 'phosphor-react-native';

interface Props {
  calendar: CalendarDay[] | undefined;
  /** The month on screen; the parent fetches `calendar` for it. */
  year: number;
  monthIndex: number;
  onShiftMonth: (delta: number) => void;
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

/** 2024-01-01 was a Monday: seven days from it give localized Mon…Sun initials. */
const MONDAY_ANCHOR = new Date(2024, 0, 1);

/** Columns before the 1st in a Monday-first grid (JS getDay() is Sunday = 0). */
const leadingBlankDays = (year: number, monthIndex: number) => (new Date(year, monthIndex, 1).getDay() + 6) % 7;

/** Month grid, Monday first; tapping a day selects it for the meal history above. */
export const NutritionCalendar: React.FC<Props> = ({
  calendar, year, monthIndex, onShiftMonth, selectedDate, onSelectDate,
}) => {
  const { t, i18n } = useTranslation();
  const byDate = new Map((calendar ?? []).map((c) => [c.date, c]));
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const calendarDates = Array.from(
    { length: daysInMonth },
    (_, i) => `${localMonthStr(year, monthIndex)}-${String(i + 1).padStart(2, '0')}`,
  );
  const weekdayInitials = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(MONDAY_ANCHOR);
    d.setDate(d.getDate() + i);
    return d.toLocaleDateString(i18n.language, { weekday: 'narrow' });
  });

  return (
    <>
      <SectionTitle title={t('nutritionDashboard.nutritionCalendar')} />
      <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
              <Text style={styles.calendarMonth}>
                  {new Date(year, monthIndex, 1).toLocaleDateString(i18n.language, { month: 'long', year: 'numeric' })}
              </Text>
              <View style={styles.calendarNav}>
                  <TouchableOpacity
                      onPress={() => onShiftMonth(-1)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityRole="button"
                      accessibilityLabel={t('a11y.previousMonth', { defaultValue: 'Previous month' })}
                  ><InlineIcon icon={CaretLeft} style={styles.calNavText} /></TouchableOpacity>
                  <TouchableOpacity
                      onPress={() => onShiftMonth(1)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityRole="button"
                      accessibilityLabel={t('a11y.nextMonth', { defaultValue: 'Next month' })}
                  ><InlineIcon icon={CaretRight} style={styles.calNavText} /></TouchableOpacity>
              </View>
          </View>
          <View style={styles.calendarGrid}>
              {weekdayInitials.map((d, i) => (
                  <Text key={i} style={styles.calDayLabel}>{d}</Text>
              ))}
              {Array.from({ length: leadingBlankDays(year, monthIndex) }).map((_, i) => (
                  <View key={`empty-${i}`} style={styles.calCell} />
              ))}
              {calendarDates.map((dateStr, i) => {
                  const day = byDate.get(dateStr);
                  const isSelected = selectedDate === dateStr;
                  return (
                      <TouchableOpacity
                          key={dateStr}
                          style={[styles.calCell, isSelected && styles.calCellSelected]}
                          onPress={() => onSelectDate(dateStr)}
                          accessibilityRole="button"
                          accessibilityLabel={dateStr}
                          accessibilityState={{ selected: isSelected }}
                      >
                          <Text style={[styles.calCellDate, isSelected && styles.calCellDateSelected]}>{i + 1}</Text>
                          {/* No dot on an unlogged day: no data is not a missed goal. */}
                          {day?.logged && (
                              <View style={[styles.calDot, { backgroundColor: day.isGoalMet ? palette.brand[500] : palette.gray[600] }]} />
                          )}
                      </TouchableOpacity>
                  );
              })}
          </View>
          <View style={styles.calLegend}>
              <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: palette.brand[500] }]} />
                  <Text style={styles.legendText}>{t('nutritionDashboard.goalReached')}</Text>
              </View>
              <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: palette.gray[600] }] } />
                  <Text style={styles.legendText}>{t('nutritionDashboard.notReached')}</Text>
              </View>
          </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  calendarCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: 24,
    padding: 20,
    marginBottom: 40,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  calendarMonth: {
    color: palette.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  calendarNav: {
    flexDirection: 'row',
    gap: 15,
  },
  calNavText: {
    color: palette.white,
    fontSize: 20,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calDayLabel: {
    width: '14.28%',
    textAlign: 'center',
    color: palette.gray[500],
    fontSize: 10,
    marginBottom: 10,
  },
  calCell: {
    width: '14.28%',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calCellSelected: {
    backgroundColor: theme.glass.fillStrong,
    borderRadius: 8,
  },
  calCellDate: {
    color: palette.white,
    fontSize: 12,
    textAlign: 'center',
  },
  calCellDateSelected: {
    fontWeight: 'bold',
    color: palette.brand[500],
  },
  calDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
  },
  calLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 10, color: palette.zinc[500] },
});
