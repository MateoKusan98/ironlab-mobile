import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Barbell, Timer, Moon, CheckCircle, CaretRight } from 'phosphor-react-native';
import { Card } from '../../../components/ui';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { theme, palette, alpha } from '../../../theme';
import { HomePlan } from './useHomeDashboard';
import { SessionPreview } from './SessionPreview';
import { ScheduleShift } from './ScheduleShiftSheet';
import { homeCardStyles } from './homeCard.styles';
import { dayLabel } from './dayLabel';

type Props = {
  plan: HomePlan | null;
  activeSessionId: string | null;
  planLoading: boolean;
  /** A scheduled day with today's session not yet logged. */
  isTrainingDay: boolean;
  /** Coached athletes get no rescheduling affordances — see useHomeDashboard.reviewStatus. */
  coached: boolean;
  todayDayName: string;
  onStart: () => void;
  onOpenAICoach: () => void;
  onShift: (shift: ScheduleShift) => void;
};

const SetupPrompt: React.FC<{ title: string; onPress: () => void }> = ({ title, onPress }) => {
  const { t } = useTranslation();
  return (
    <TouchableOpacity accessibilityRole="button" style={styles.setupPrompt} onPress={onPress}>
      <Text style={styles.setupPromptText}>{title}</Text>
      <Text style={styles.setupPromptSub}>{t('home.generateFirst')}</Text>
    </TouchableOpacity>
  );
};

const ShiftLink: React.FC<{ label: string; onPress: () => void }> = ({ label, onPress }) => (
  <TouchableOpacity accessibilityRole="button" style={styles.shiftLink} onPress={onPress}>
    <Text style={styles.shiftLinkText}>{label}</Text>
  </TouchableOpacity>
);

const RestDayBlock: React.FC<Pick<Props, 'plan' | 'coached' | 'onShift'>> = ({ plan, coached, onShift }) => {
  const { t } = useTranslation();
  const completedToday = plan?.completedToday ?? false;
  const nextScheduledDay = plan?.nextScheduledDay ?? null;
  // The next session's plan is regenerated in the background after finishing a workout.
  // While that runs, the stored nextSessionJson is still the session just completed, so
  // hide the stale preview behind a spinner instead of re-surfacing the old workout.
  const regenerating = plan?.regenerating ?? false;

  return (
    <View style={styles.restDayBlock}>
      {completedToday ? (
        <CheckCircle size={40} weight="fill" color={palette.brand[400]} style={styles.restDayIcon} />
      ) : (
        <Moon size={40} weight="fill" color={palette.gray[500]} style={styles.restDayIcon} />
      )}
      <Text style={styles.restDayText}>
        {completedToday
          ? t('home.doneForToday', { defaultValue: 'Nice work — done for today' })
          : t('home.restDay')}
      </Text>
      {nextScheduledDay && (
        <Text style={styles.restDaySub}>{t('home.nextSession')}: {dayLabel(nextScheduledDay)}</Text>
      )}
      {regenerating ? (
        /* Next session's plan is still regenerating in the background — show a
           spinner instead of the just-completed workout, and hide "Train anyway"
           until the fresh session lands (polled in silently). */
        <View style={styles.regenBlock}>
          <ActivityIndicator color={palette.brand[500]} />
          <Text style={styles.regenText}>
            {t('home.preparingNext', { defaultValue: 'Preparing your next session…' })}
          </Text>
        </View>
      ) : (
        <>
          <SessionPreview session={plan?.nextSessionJson} spaced />
          {nextScheduledDay && !coached && (
            <ShiftLink
              label={t('home.trainEarly.cta', { defaultValue: 'Train anyway' })}
              onPress={() => onShift({ kind: 'early', day: nextScheduledDay })}
            />
          )}
        </>
      )}
    </View>
  );
};

const SessionReadyBlock: React.FC<Pick<Props, 'plan' | 'coached' | 'todayDayName' | 'onStart' | 'onShift'>> = ({
  plan, coached, todayDayName, onStart, onShift,
}) => {
  const { t } = useTranslation();
  const skipAheadDay = plan?.skipAheadDay ?? null;
  return (
    <>
      <View style={styles.sessionReadyRow}>
        <View style={styles.sessionReadyDot} />
        <Text style={styles.sessionReadyText}>{t('home.sessionReady')}</Text>
      </View>
      <SessionPreview session={plan?.nextSessionJson} />
      <TouchableOpacity accessibilityRole="button" style={styles.startBtn} onPress={onStart}>
        <Text style={styles.startBtnText}>{t('home.startWorkout')}</Text>
      </TouchableOpacity>
      {skipAheadDay && skipAheadDay !== todayDayName && !coached && (
        <ShiftLink
          label={t('home.skipAhead.cta', { defaultValue: 'Skip → do {{day}} instead', day: dayLabel(skipAheadDay) })}
          onPress={() => onShift({ kind: 'skip', day: skipAheadDay })}
        />
      )}
    </>
  );
};

/** The card body for whichever state today is in — exactly one renders. */
const WorkoutCardBody: React.FC<Props> = (props) => {
  const { t } = useTranslation();
  const { plan, activeSessionId, planLoading, isTrainingDay, onStart, onOpenAICoach } = props;

  if (activeSessionId) {
    return (
      <TouchableOpacity
        style={styles.resumeBtn}
        onPress={onStart}
        accessibilityRole="button"
        accessibilityLabel={t('home.tapToResume')}
      >
        <View style={styles.resumePulse} />
        <Text style={styles.resumeBtnText}>{t('home.tapToResume')}</Text>
        <InlineIcon icon={CaretRight} style={styles.resumeChevron} />
      </TouchableOpacity>
    );
  }
  if (planLoading) return <ActivityIndicator color={palette.brand[500]} style={styles.loading} />;
  if ((plan?.trainingDays?.length ?? 0) === 0) return <SetupPrompt title={t('home.noSchedule')} onPress={onOpenAICoach} />;
  if (!isTrainingDay) return <RestDayBlock {...props} />;
  if (plan?.nextSessionJson) return <SessionReadyBlock {...props} />;
  return <SetupPrompt title={t('home.noPlan')} onPress={onOpenAICoach} />;
};

/** Today's workout — takes over entirely when a session is in progress. */
export const TodayWorkoutCard: React.FC<Props> = (props) => {
  const { t } = useTranslation();
  const { activeSessionId, isTrainingDay } = props;

  return (
    <Card style={[homeCardStyles.cardSpacing, activeSessionId ? styles.cardActive : isTrainingDay && styles.cardHighlight]}>
      <View style={homeCardStyles.cardHeader}>
        {activeSessionId
          ? <Timer size={22} weight="fill" color={palette.error[500]} />
          : <Barbell size={22} weight="bold" color={palette.brand[400]} />
        }
        <Text style={homeCardStyles.cardTitle}>{activeSessionId ? t('session.workoutInProgress') : t('home.todaysWorkout')}</Text>
      </View>
      <WorkoutCardBody {...props} />
    </Card>
  );
};

const styles = StyleSheet.create({
  cardHighlight: {
    borderColor: theme.glass.brandBorder,
    backgroundColor: theme.glass.brandFill,
  },
  cardActive: {
    borderColor: palette.error[500],
    backgroundColor: alpha(palette.error[500], 0.063),
  },
  loading: { marginVertical: 16 },

  resumeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: alpha(palette.error[500], 0.082),
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: alpha(palette.error[500], 0.251),
  },
  resumePulse: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: palette.error[500],
  },
  resumeBtnText: { flex: 1, fontSize: 15, fontWeight: '700', color: palette.error[500] },
  resumeChevron: { fontSize: 20, color: palette.error[500], fontWeight: '700' },

  setupPrompt: { alignItems: 'center', paddingVertical: 12 },
  setupPromptText: { fontSize: 14, color: palette.gray[300], textAlign: 'center', fontWeight: '600', marginBottom: 4 },
  setupPromptSub: { fontSize: 12, color: palette.gray[500], textAlign: 'center' },

  restDayBlock: { alignItems: 'center', paddingVertical: 12 },
  restDayIcon: { marginBottom: 6 },
  restDayText: { fontSize: 18, fontWeight: '700', color: palette.gray[300], marginBottom: 4 },
  restDaySub: { fontSize: 13, color: palette.gray[500] },
  shiftLink: { marginTop: 12, paddingVertical: 8, paddingHorizontal: 12, alignSelf: 'center' },
  shiftLinkText: { fontSize: 14, fontWeight: '600', color: palette.brand[400] },
  regenBlock: { alignItems: 'center', gap: 10, marginTop: 16, paddingVertical: 8 },
  regenText: { fontSize: 13, color: palette.gray[400], textAlign: 'center' },

  sessionReadyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  sessionReadyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.brand[500],
  },
  sessionReadyText: {
    fontSize: 13,
    color: palette.gray[400],
  },
  startBtn: {
    backgroundColor: palette.brand[600],
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  startBtnText: { fontSize: 15, fontWeight: '700', color: palette.white },
});
