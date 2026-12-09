import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme, palette } from '../../theme';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useAuthStore } from '../../stores/auth.store';
import { UserAvatar } from '../../components/ui/UserAvatar';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { PersonSimpleRun, Lightning, CalendarBlank, ChartBar, Camera, Flask, Trophy, type Icon } from 'phosphor-react-native';
import { UserRole } from '@shared';
import { RecoveryWeekCard } from '../../components/ui/RecoveryWeekControl';
import { MuscleVolumeCard } from '../../components/ui/MuscleVolumeCard';
import { TechniqueCard } from '../../components/ui/TechniqueCard';
import { AmbientGlow } from '../../components/ui/AmbientGlow';
import { GlassIcon } from '../../components/ui/GlassIcon';
import { ActionRow } from './workouts/ActionRow';
import { CoachHeroCard } from './workouts/CoachHeroCard';

const QuickTile: React.FC<{ icon: Icon; label: string; sub: string; onPress: () => void }> = ({ icon, label, sub, onPress }) => (
  <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} style={styles.quickCard} onPress={onPress} activeOpacity={0.75}>
    <GlassIcon icon={icon} size={40} />
    <Text style={styles.quickLabel}>{label}</Text>
    <Text style={styles.quickSub}>{sub}</Text>
  </TouchableOpacity>
);

export const WorkoutScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useAuthStore((s) => s.user);

  return (
    <SafeAreaView style={styles.container}>
      <AmbientGlow />
      <ScreenHeader
        left={<UserAvatar user={user} size={36} />}
        title={t('nav.workouts')}
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Coach hero — opens the coach hub (plan screen), which owns the competition
            date, coach memory and recovery controls, and has its own Start button.
            Jumping straight to StartSession from here hid all of that: no other
            entry point in the Workouts tab reaches AICoachPlan. */}
        <CoachHeroCard
          kicker={t('workouts.coachKicker')}
          title={user?.isAICoachSetupComplete ? t('workouts.sessionReady') : t('workouts.getAI')}
          cta={user?.isAICoachSetupComplete ? t('workouts.openCoach') : t('workouts.getStarted')}
          onPress={() => user?.isAICoachSetupComplete ? navigation.navigate('AICoachPlan') : navigation.navigate('AICoachWelcome')}
        />

        <Text style={styles.sectionTitle}>{t('workouts.startTraining')}</Text>
        <ActionRow
          icon={Lightning}
          title={t('workouts.logSession')}
          subtitle={t('workouts.trackSets')}
          onPress={() => navigation.navigate('StartSession', { freeSession: true })}
        />
        <ActionRow
          icon={PersonSimpleRun}
          title={t('workouts.logCardio')}
          subtitle={t('workouts.logCardioSub')}
          onPress={() => navigation.navigate('CardioLog')}
        />
        <ActionRow
          icon={Camera}
          color={palette.violet[400]}
          title={t('workouts.assessForm')}
          subtitle={t('workouts.assessFormSub')}
          onPress={() => navigation.navigate('FormCheck')}
        />

        {/* Recovery week / vacation — banner while active, entry card otherwise */}
        {user?.isAICoachSetupComplete && <RecoveryWeekCard />}

        {/* Section: Track Progress */}
        <Text style={styles.sectionTitle}>{t('workouts.trackProgress')}</Text>

        {/* What the coach has actually been programming, per muscle. Renders itself away
            when there is no measured history, so a new athlete never sees an audit of
            work they have not done yet. */}
        {user?.isAICoachSetupComplete && <MuscleVolumeCard />}

        {/* What the form-check videos said, per movement — and the ask for the lifts he
            has never filmed. Renders itself away until his own logs can name them. */}
        {user?.isAICoachSetupComplete && <TechniqueCard />}

        <View style={styles.quickRow}>
          <QuickTile icon={CalendarBlank} label={t('nav.history')} sub={t('workouts.pastSessions')} onPress={() => navigation.navigate('WorkoutHistory')} />
          <QuickTile icon={ChartBar} label={t('nav.stats')} sub={t('workouts.volumeTrends')} onPress={() => navigation.navigate('Stats')} />
          <QuickTile icon={Trophy} label={t('nav.prs', { defaultValue: 'Records' })} sub={t('workouts.allTimeBests')} onPress={() => navigation.navigate('PRs')} />
        </View>

        {(user?.role === UserRole.ROLE_ADMIN || user?.role === UserRole.ROLE_SUPER_ADMIN) && (
          <>
            <Text style={styles.sectionTitle}>{t('workouts.admin')}</Text>
            <ActionRow
              icon={Flask}
              color={palette.violet[400]}
              title={t('workouts.aiLab')}
              subtitle={t('workouts.aiLabSub')}
              onPress={() => navigation.navigate('AdminAILab', {})}
            />
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  sectionTitle: { ...theme.kicker, color: palette.gray[500], marginBottom: 12, marginTop: 28 },
  quickRow: { flexDirection: 'row', gap: 12 },
  quickCard: {
    flex: 1,
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
    gap: 8,
  },
  quickLabel: { fontSize: 14, fontWeight: '700', color: palette.white },
  quickSub: { fontSize: 12, color: palette.gray[500] },
});
