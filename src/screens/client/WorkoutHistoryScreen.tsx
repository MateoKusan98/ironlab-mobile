import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Tray } from 'phosphor-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { LANGUAGE_LOCALES, safeLocaleDateString } from '../../i18n';
import { useSettingsStore } from '../../stores/settings.store';
import { useAuthStore } from '../../stores/auth.store';
import { palette } from '../../theme';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { UserAvatar } from '../../components/ui/UserAvatar';
import { AmbientGlow } from '../../components/ui/AmbientGlow';
import { InlineIcon } from '../../components/ui/InlineIcon';
import { useWorkoutHistory } from './history/useWorkoutHistory';
import { sessionDate, sessionsByDay, weekRange, weekTotals } from './history/historyWeek';
import { WeekNavigator, DayStrip, WeekSummary } from './history/WeekOverview';
import { CardioSessionCard, StrengthSessionCard } from './history/SessionCards';
import { styles } from './history/history.styles';

/** One week at a time: Mon–Sun strip, the week's totals, then a card per session. */
export const WorkoutHistoryScreen: React.FC = () => {
  const { t } = useTranslation();
  const locale = LANGUAGE_LOCALES[useSettingsStore((s) => s.language)] ?? 'en-US';
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useAuthStore((s) => s.user);
  const history = useWorkoutHistory();
  // 0 = this week, −1 = last week; the future is not browsable.
  const [weekOffset, setWeekOffset] = useState(0);

  const { start, end } = weekRange(weekOffset);
  const byDay = sessionsByDay(history.sessions, start, end);
  const totals = weekTotals(byDay);
  const headerLeft = <UserAvatar user={user} size={36} />;

  if (history.loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader left={headerLeft} title={t('history.title')} />
        <ActivityIndicator color={palette.brand[500]} size="large" style={styles.loading} />
      </SafeAreaView>
    );
  }

  const shortDate = (d: Date, withYear = false) =>
    safeLocaleDateString(d, locale, { month: 'short', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}) });
  const weekLabel = weekOffset === 0 ? t('history.thisWeek')
    : weekOffset === -1 ? t('history.lastWeek')
      : `${shortDate(start)} – ${shortDate(end, true)}`;
  const orderedSessions = Array.from(byDay.entries()).sort((a, b) => a[0] - b[0]).flatMap(([, day]) => day);

  return (
    <SafeAreaView style={styles.container}>
      <AmbientGlow />
      <ScreenHeader left={headerLeft} title={t('history.title')} />
      <WeekNavigator
        label={weekLabel}
        canGoForward={weekOffset < 0}
        onBack={() => setWeekOffset((w) => w - 1)}
        onForward={() => setWeekOffset((w) => Math.min(0, w + 1))}
      />
      <DayStrip byDay={byDay} plannedDays={history.plannedDays} />
      {totals.sessions > 0 && <WeekSummary totals={totals} />}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={history.refreshing} onRefresh={history.refresh} tintColor={palette.brand[500]} />}
      >
        {totals.sessions === 0 ? (
          <View style={styles.empty}>
            <InlineIcon icon={Tray} style={styles.emptyIcon} />
            <Text style={styles.emptyText}>{t('history.noWorkouts')}</Text>
            {weekOffset < 0 && <Text style={styles.emptySubtext}>Navigate forward to see more recent weeks</Text>}
          </View>
        ) : (
          orderedSessions.map((session) => {
            const dayLabel = safeLocaleDateString(sessionDate(session), locale, { weekday: 'long', month: 'short', day: 'numeric' });
            return session.sessionType === 'cardio' ? (
              <CardioSessionCard key={session.id} session={session} dayLabel={dayLabel} />
            ) : (
              <StrengthSessionCard
                key={session.id}
                session={session}
                dayLabel={dayLabel}
                onPress={() => navigation.navigate('SessionDetail', { sessionId: session.id })}
              />
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};
