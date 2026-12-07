import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { UserAvatar } from '../../components/ui/UserAvatar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette } from '../../theme';
import { useAuthStore } from '../../stores/auth.store';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useQueryClient } from '@tanstack/react-query';
import { useFoodLogs, useNutritionSummary, useNutritionCalendar } from '../../hooks/useNutrition';
import { NutritionSetupWizard } from '../setup/NutritionSetupWizard';
import { CalorieBankHeader } from './nutrition-dashboard/CalorieBankHeader';
import { CoachAdviceCard } from './nutrition-dashboard/CoachAdviceCard';
import { CalorieAdaptationCard } from './nutrition-dashboard/CalorieAdaptationCard';
import { PeriodStats } from './nutrition-dashboard/PeriodStats';
import { TodayBreakdown } from './nutrition-dashboard/TodayBreakdown';
import { MealActions } from './nutrition-dashboard/MealActions';
import { TodayRingCard } from './nutrition-dashboard/TodayRingCard';
import { MealHistory } from './nutrition-dashboard/MealHistory';
import { NutritionCalendar } from './nutrition-dashboard/NutritionCalendar';
import { localDateStr, localMonthStr } from '../../utils/localDate';

export const NutritionDashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState('1w');

  const today = localDateStr();
  const [selectedDate, setSelectedDate] = useState(today);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), monthIndex: now.getMonth() };
  });
  const shiftCalendarMonth = (delta: number) => {
    setCalendarMonth((prev) => {
      const d = new Date(prev.year, prev.monthIndex + delta, 1);
      return { year: d.getFullYear(), monthIndex: d.getMonth() };
    });
  };

  const { data: summary, isLoading: summaryLoading } = useNutritionSummary(activeFilter);
  const { data: calendar } = useNutritionCalendar(localMonthStr(calendarMonth.year, calendarMonth.monthIndex));
  const { data: foodLogs } = useFoodLogs(selectedDate);

  // Gate the dashboard behind nutrition setup so calorie/macro targets are
  // personalized before any numbers are shown — otherwise the summary endpoint
  // falls back to a generic 2000 kcal / 30-40-30 split for every account.
  const isNutritionSetupDone = user && user.isNutritionSetupComplete === true;
  if (!isNutritionSetupDone) {
    return (
      <NutritionSetupWizard
        onComplete={() => {
          queryClient.invalidateQueries({ queryKey: ['nutritionSummary'] });
          queryClient.invalidateQueries({ queryKey: ['nutritionCalendar'] });
          queryClient.invalidateQueries({ queryKey: ['foodLogs'] });
        }}
      />
    );
  }

  if (summaryLoading) {
    return (
        <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ color: palette.white }}>{t('nutritionDashboard.loadingData')}</Text>
        </SafeAreaView>
    );
  }


  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.navigate('ClientApp')}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.openProfile', { defaultValue: 'Open profile' })}
          >
            <UserAvatar user={user} size={40} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('nav.nutrition')}</Text>
          {/* Spacer keeps the title centered (no live notifications screen yet) */}
          <View style={styles.headerSpacer} />
        </View>

        {summary && <CalorieBankHeader netBalance={summary.netBalance ?? 0} />}
        <CoachAdviceCard />
        <CalorieAdaptationCard />
        <PeriodStats summary={summary} activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        <TodayBreakdown summary={summary} />
        <MealActions />
        {/* The server always resolves targets; without a summary there is nothing true to draw. */}
        {summary?.today && summary.targets && (
          <TodayRingCard
            todayTotals={summary.today}
            targets={summary.targets}
            cardioCaloriesBurned={summary.cardioCaloriesBurned ?? 0}
          />
        )}
        <MealHistory foodLogs={foodLogs} selectedDate={selectedDate} today={today} />
        <NutritionCalendar
          calendar={calendar}
          year={calendarMonth.year}
          monthIndex={calendarMonth.monthIndex}
          onShiftMonth={shiftCalendarMonth}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.black,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: palette.white,
  },
  headerSpacer: {
    width: 40,
    height: 40,
  },
});
