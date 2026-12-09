import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { ChartBar } from 'phosphor-react-native';
import { sessionService, AthleteStats } from '../../services/session.service';
import { palette } from '../../theme';
import { useAuthStore } from '../../stores/auth.store';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { UserAvatar } from '../../components/ui/UserAvatar';
import { formatVolume } from '../../units/weight';
import { useLiftingUnit } from '../../units/useLiftingUnit';
import { RpeCalculatorButton } from './rpe-calculator/RpeCalculatorButton';
import { formatDate } from '../../i18n/dateFormat';
import { useDateLocale } from '../../i18n/useDateLocale';
import { AmbientGlow } from '../../components/ui/AmbientGlow';
import { GlassIcon } from '../../components/ui/GlassIcon';
import { HeroStat } from './stats/StatsCards';
import { PerformanceTab } from './stats/PerformanceTab';
import { RecordsTab } from './stats/RecordsTab';
import { BodyTab } from './stats/BodyTab';
import { WellbeingTab } from './stats/WellbeingTab';
import { styles } from './stats/stats.styles';

type Tab = 'performance' | 'records' | 'body' | 'wellbeing';

export const StatsScreen: React.FC = () => {
  const unit = useLiftingUnit();
  const { t } = useTranslation();
  const locale = useDateLocale();
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState<AthleteStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('performance');

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      sessionService.getStats()
        .then(setStats)
        .catch(() => setStats(null))
        .finally(() => setLoading(false));
    }, []),
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader left={<UserAvatar user={user} size={36} />} title={t('stats.title')} />
        <View style={styles.centerFill}>
          <ActivityIndicator size="large" color={palette.brand[500]} />
          <Text style={styles.loadingText}>{t('stats.crunchingData')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!stats || stats.overview.totalSessions === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader left={<UserAvatar user={user} size={36} />} title={t('stats.title')} />
        <View style={styles.centerFill}>
          <GlassIcon icon={ChartBar} size={64} />
          <Text style={styles.emptyTitle}>{t('stats.noDataYet')}</Text>
          <Text style={styles.emptyText}>{t('stats.noDataSub')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { overview } = stats;

  return (
    <SafeAreaView style={styles.container}>
      <AmbientGlow />
      <ScreenHeader
        left={<UserAvatar user={user} size={36} />}
        title={t('stats.title')}
        subtitle={overview.firstSessionDate ? t('stats.trainingSince', { date: formatDate(overview.firstSessionDate, locale, 'monthYear') }) : undefined}
        right={<RpeCalculatorButton />}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Hero Stats Grid ─────────────────────────────────────────────── */}
        <View style={styles.heroGrid}>
          <HeroStat label={t('stats.sessions')} value={overview.totalSessions} />
          <HeroStat label={t('stats.allTimeVolume')} value={formatVolume(overview.totalVolumeKg, unit)} accent />
          <HeroStat label={t('stats.weekStreak')} value={`${overview.currentWeekStreak}w`} sub={overview.currentWeekStreak > 0 ? t('stats.onStreak', { defaultValue: 'on a streak' }) : undefined} />
          <HeroStat label={t('stats.prsThisMonth')} value={overview.truePrsThisMonth} />
        </View>

        {/* ── Quick Activity Row ──────────────────────────────────────────── */}
        <View style={styles.activityRow}>
          <View style={styles.activityChip}>
            <Text style={styles.activityVal}>{overview.sessionsLast7Days}</Text>
            <Text style={styles.activityLabel}>{t('stats.thisWeek')}</Text>
          </View>
          <View style={styles.activityDivider} />
          <View style={styles.activityChip}>
            <Text style={styles.activityVal}>{overview.sessionsLast30Days}</Text>
            <Text style={styles.activityLabel}>{t('stats.last30Days')}</Text>
          </View>
          <View style={styles.activityDivider} />
          <View style={styles.activityChip}>
            <Text style={styles.activityVal}>{overview.avgSessionDurationMinutes ?? '—'}{overview.avgSessionDurationMinutes ? 'min' : ''}</Text>
            <Text style={styles.activityLabel}>{t('stats.avgDuration')}</Text>
          </View>
          <View style={styles.activityDivider} />
          <View style={styles.activityChip}>
            <Text style={styles.activityVal}>{overview.totalReps.toLocaleString()}</Text>
            <Text style={styles.activityLabel}>{t('stats.totalReps')}</Text>
          </View>
        </View>

        {/* ── Tab switcher ─────────────────────────────────────────────────── */}
        <View style={styles.tabRow}>
          {(['performance', 'records', 'body', 'wellbeing'] as const).map(tab => (
            <TouchableOpacity
              accessibilityRole="button"
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'performance' ? t('stats.performance')
                  : tab === 'records' ? t('stats.records')
                  : tab === 'body' ? t('stats.bodyParts')
                  : t('stats.wellbeing')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'performance' && <PerformanceTab stats={stats} />}
        {activeTab === 'records' && <RecordsTab stats={stats} />}
        {activeTab === 'body' && <BodyTab stats={stats} />}
        {activeTab === 'wellbeing' && <WellbeingTab stats={stats} />}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
};
