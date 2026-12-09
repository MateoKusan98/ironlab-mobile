import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { CalendarBlank, Question, Barbell, Robot } from 'phosphor-react-native';
import { LANGUAGE_LOCALES, safeLocaleDateString } from '../../i18n';
import { useSettingsStore } from '../../stores/settings.store';
import { useAuthStore } from '../../stores/auth.store';
import { useFoodLogs } from '../../hooks/useNutrition';
import { theme, palette } from '../../theme';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { UserAvatar } from '../../components/ui/UserAvatar';
import { HomeQuizCard } from '../../components/HomeQuizCard';
import { localDateStr } from '../../utils/localDate';
import { AmbientGlow } from '../../components/ui/AmbientGlow';
import { GlassIconButton } from '../../components/ui/GlassIconButton';
import { useHomeDashboard } from './home/useHomeDashboard';
import { useStepCounter } from './home/useStepCounter';
import { useSlideUpSheet } from './home/useSlideUpSheet';
import { DevTimeBanner } from './home/DevTimeBanner';
import { ProposalCard } from './home/ProposalCard';
import { CatchUpCard } from './home/CatchUpCard';
import { TodayWorkoutCard } from './home/TodayWorkoutCard';
import { CheckInCard, NutritionTodayCard, StepsCard } from './home/DailyCards';
import { TodayRecapCard } from './home/TodayRecapCard';
import { CreatineReminderSheet } from './home/CreatineReminderSheet';
import { ScheduleShift, ScheduleShiftSheet } from './home/ScheduleShiftSheet';

const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export const HomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const locale = LANGUAGE_LOCALES[useSettingsStore((s) => s.language)] ?? 'en-US';
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useAuthStore((s) => s.user);
  const today = localDateStr();
  const firstName = user?.name?.split(' ')[0];
  const greeting = firstName ? t('home.hey', { name: firstName }) : t('home.heyThere');
  const todayDayName = DAY_NAMES[new Date().getDay()];

  const dashboard = useHomeDashboard();
  const { plan, activeSessionId } = dashboard;
  const { steps, available: stepsAvailable } = useStepCounter();
  const { data: foodLogs, isLoading: logsLoading, refetch: refetchLogs } = useFoodLogs(today);
  const [catchUpDismissed, setCatchUpDismissed] = useState(false);
  const shiftSheet = useSlideUpSheet<ScheduleShift>();

  const handleRefresh = () => {
    dashboard.loadDashboard(true);
    refetchLogs();
  };

  const totalCalories = foodLogs?.reduce((sum, log) => sum + (log.calories || 0), 0) || 0;
  // Today's strength session is already logged. Treat the rest of today like a rest
  // day so the card offers the NEXT session (e.g. "train Wednesday early") instead of
  // re-issuing the session just completed.
  const completedToday = plan?.completedToday ?? false;
  const isTrainingDay = (plan?.trainingDays?.includes(todayDayName) ?? false) && !completedToday;
  // A coached athlete's sessions are approved one at a time, so anything that asks for
  // a different day has no approved session behind it. Hidden rather than inert.
  const coached = dashboard.reviewStatus?.hasCoach === true;
  // Missed-session catch-up: server detects a scheduled day earlier this week with
  // no logged session and recommends make-up vs skip (48h-spacing rule).
  const missed = plan?.missedSession ?? null;
  const showCatchUp = !!missed && !catchUpDismissed && !activeSessionId && !coached;

  const startTodayWorkout = () => {
    if (activeSessionId) {
      navigation.navigate('ActiveWorkout', {
        sessionId: activeSessionId,
        plannedExercises: plan?.nextSessionJson?.exercises ?? undefined,
        barLoading: plan?.barLoading ?? null,
      });
      return;
    }
    navigation.navigate('StartSession', {
      plan: plan?.planText ?? undefined,
      nextSessionJson: plan?.nextSessionJson ?? undefined,
    });
  };

  // "Train anyway": pull the next scheduled session forward.
  //  - Genuine rest day (nothing done today): the plan already targets
  //    nextScheduledDay, so reuse it directly — no AI wait, no flag.
  //  - Already trained today (training-ahead, e.g. did Wed and now want Fri): the
  //    stored plan still targets the day just completed, and the `planFromToday`
  //    guard would re-serve it. Force a fresh build for the next slot via trainAhead.
  // "Skip": skip the upcoming scheduled day and generate the one after it (skipNext).
  const confirmShift = (kind: ScheduleShift['kind']) => {
    const params = kind === 'skip'
      ? { skipNext: true }
      : completedToday
        ? { trainAhead: true }
        : { plan: plan?.planText ?? undefined, nextSessionJson: plan?.nextSessionJson ?? undefined };
    shiftSheet.close(() => navigation.navigate('StartSession', params));
  };

  // AI Coach is gated behind setup — never let the user reach the plan/generate
  // screen without an AI profile. Route them through the setup flow instead.
  const openAICoach = () => {
    navigation.navigate(user?.isAICoachSetupComplete ? 'AICoachPlan' : 'AICoachWelcome');
  };

  return (
    <SafeAreaView style={styles.container}>
      <AmbientGlow />
      <ScreenHeader
        left={<UserAvatar user={user} size={36} />}
        title={isTrainingDay ? t('home.trainingDay') : greeting}
        subtitle={safeLocaleDateString(new Date(), locale, { weekday: 'long', month: 'long', day: 'numeric' })}
        right={
          <View style={styles.headerBtnRow}>
            <GlassIconButton icon={CalendarBlank} onPress={() => navigation.navigate('WorkoutHistory')} accessibilityLabel={t('nav.history')} />
            <GlassIconButton icon={Question} onPress={() => navigation.navigate('SupportChat')} accessibilityLabel={t('support.title', { defaultValue: 'Support' })} />
          </View>
        }
      />
      <DevTimeBanner onReset={() => dashboard.loadDashboard(true)} />

      <ScrollView
        style={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={dashboard.refreshing || logsLoading}
            onRefresh={handleRefresh}
            tintColor={palette.brand[500]}
          />
        }
      >
        {dashboard.proposal && (
          <ProposalCard proposal={dashboard.proposal} onResolved={dashboard.clearProposal} />
        )}

        {showCatchUp && missed && (
          <CatchUpCard
            missed={missed}
            recommendation={plan?.catchUpRecommendation ?? null}
            onMakeUp={() => navigation.navigate('StartSession', { makeUp: true })}
            onSkip={() => setCatchUpDismissed(true)}
          />
        )}

        <TodayWorkoutCard
          plan={plan}
          activeSessionId={activeSessionId}
          planLoading={dashboard.planLoading}
          isTrainingDay={isTrainingDay}
          coached={coached}
          todayDayName={todayDayName}
          onStart={startTodayWorkout}
          onOpenAICoach={openAICoach}
          onShift={shiftSheet.open}
        />

        {dashboard.reviewStatus?.hasCoach && (
          <CheckInCard checkIn={dashboard.checkIn} onPress={() => navigation.navigate('DailyCheckIn')} />
        )}
        <NutritionTodayCard calories={totalCalories} meals={foodLogs?.length || 0} />
        {stepsAvailable && <StepsCard steps={steps} />}
        <TodayRecapCard summary={dashboard.todaySummary} />

        <View style={styles.quickRow}>
          <TouchableOpacity accessibilityRole="button" style={styles.quickCard} onPress={openAICoach}>
            <Robot size={26} weight="bold" color={palette.brand[400]} />
            <Text style={styles.quickLabel}>{t('home.aiCoach')}</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" style={styles.quickCard} onPress={() => navigation.navigate('StartSession', { freeSession: true })}>
            <Barbell size={26} weight="bold" color={palette.brand[400]} />
            <Text style={styles.quickLabel}>{t('home.logWorkout')}</Text>
          </TouchableOpacity>
        </View>

        {/* Rated quiz — one question, answered inline; shares the Elo rating
            with the full quiz screen */}
        <HomeQuizCard style={styles.quiz} />
      </ScrollView>

      <CreatineReminderSheet />
      <ScheduleShiftSheet
        shift={shiftSheet.content}
        translateY={shiftSheet.translateY}
        onConfirm={confirmShift}
        onCancel={() => shiftSheet.close()}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { flex: 1, paddingHorizontal: 16 },
  headerBtnRow: { flexDirection: 'row', gap: 8 },
  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 32 },
  quickCard: {
    flex: 1,
    backgroundColor: theme.glass.fill,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
    borderRadius: theme.card.radius,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 6,
  },
  quickLabel: { fontSize: 11, fontWeight: '700', color: palette.gray[300], letterSpacing: 0.3 },
  quiz: { marginTop: theme.spacing.md },
});
