import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card, PRForecastCard } from '../../../components/ui';
import { PrForecast, ReviewStatus } from '../../../services/ai-coach.service';
import { palette } from '../../../theme';
import { PlannedExercise } from './parsePlanExercises';
import { PlannedExerciseRow } from './PlannedExerciseRow';
import { styles } from './startSession.styles';

type Props = {
  prForecast: PrForecast | null;
  plannedExercises: PlannedExercise[];
  coachsCall: string | undefined;
  reviewStatus: ReviewStatus | null;
  freeSession: boolean;
  starting: boolean;
  onStart: () => void;
};

/** Step 2: today's program, the PR forecast above it, and the button that starts it. */
export const WorkoutPreviewStep: React.FC<Props> = ({
  prForecast, plannedExercises, coachsCall, reviewStatus, freeSession, starting, onStart,
}) => {
  const { t } = useTranslation();
  // Which plan row has its load derivation open. One at a time — this is a glance before
  // training, not a document.
  const [whyOpen, setWhyOpen] = useState<number | null>(null);

  return (
    <>
      {/* Is a record on today? Sits ABOVE the workout: it is the one thing that
          changes how an athlete walks into the session, and it's the last screen
          before the bar. Advisory — it never alters the prescribed loads below. */}
      <PRForecastCard forecast={prForecast} />

      {/* Coach's Plan Preview */}
      {plannedExercises.length > 0 ? (
        <View style={styles.planCard}>
          <Text style={styles.cardLabel}>{t('session.todaysProgram')}</Text>
          {plannedExercises.map((ex, i) => (
            <PlannedExerciseRow key={i} ex={ex} open={whyOpen === i} onToggle={() => setWhyOpen(whyOpen === i ? null : i)} />
          ))}
          {coachsCall ? (
            <View style={styles.coachsCall}>
              <Text style={styles.coachsCallLabel}>{t('session.coachsCall', { defaultValue: "Coach's call" })}</Text>
              <Text style={styles.coachsCallText}>{coachsCall}</Text>
            </View>
          ) : null}
          {/* A line written by a real person when they signed this session off.
              Distinct from the coach's call above, which the model writes — so it
              gets its own label rather than being blended into the AI's voice. */}
          {reviewStatus?.hasCoach && reviewStatus.state === 'released' && reviewStatus.coachNote ? (
            <View style={styles.coachsCall}>
              <Text style={styles.coachNoteLabel}>{t('session.fromYourCoach')}</Text>
              <Text style={styles.coachsCallText}>{reviewStatus.coachNote}</Text>
            </View>
          ) : null}
        </View>
      ) : freeSession ? (
        <Card padding={20} style={styles.cardSpacing}>
          <Text style={styles.cardLabel}>{t('session.freeSession')}</Text>
          <Text style={styles.noplanText}>{t('session.noPlansLoaded')}</Text>
        </Card>
      ) : (
        <Card padding={20} style={styles.cardSpacing}>
          <Text style={styles.cardLabel}>{t('session.planNotLoaded')}</Text>
          <Text style={styles.noplanText}>{t('session.planNotLoadedSub')}</Text>
        </Card>
      )}

      {/* Start Button */}
      <TouchableOpacity
        accessibilityRole="button"
        style={[styles.startBtn, starting && styles.startBtnDisabled]}
        onPress={onStart}
        disabled={starting}
      >
        {starting ? (
          <ActivityIndicator color={palette.white} />
        ) : (
          <Text style={styles.startBtnText}>{t('session.startSession')}</Text>
        )}
      </TouchableOpacity>
    </>
  );
};
