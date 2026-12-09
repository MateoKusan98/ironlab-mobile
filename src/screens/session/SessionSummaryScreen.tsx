import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Trophy } from 'phosphor-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { palette } from '../../theme';
import { useExerciseName } from '../../hooks/useExerciseName';
import { sessionService, WorkoutSession } from '../../services/session.service';
import { LANGUAGE_LOCALES, safeLocaleDateString } from '../../i18n';
import { Card, SessionDebriefCard } from '../../components/ui';
import { ShareCardModal } from './share/ShareCardModal';
import { isImageShareAvailable } from './share/viewShot';
import { MoodPicker } from './components/MoodPicker';
import { summaryStats } from './summary/summaryStats';
import { SummaryStatsRow } from './summary/SummaryStatsRow';
import { PointsCard } from './summary/PointsCard';
import { PrRecapCards } from './summary/PrRecapCards';
import { ExerciseBreakdownCard } from './summary/ExerciseBreakdownCard';
import { ShareCaptionCard } from './summary/ShareCaptionCard';
import { DurationEditModal, useDurationEdit } from './summary/DurationEditModal';
import { useShareCaptions } from './summary/useShareCaptions';
import { useSessionCompletion } from './summary/useSessionCompletion';
import { styles } from './summary/summary.styles';

type SummaryRouteProp = RouteProp<RootStackParamList, 'SessionSummary'>;

export const SessionSummaryScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { exName } = useExerciseName();
  const route = useRoute<SummaryRouteProp>();
  const { sessionId, durationMinutes, prs } = route.params;

  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [notes, setNotes] = useState('');
  const [mood, setMood] = useState('good');
  const [loading, setLoading] = useState(true);
  // Seeded from the active screen's clock; the athlete can correct it.
  const [duration, setDuration] = useState(durationMinutes);
  const durationEdit = useDurationEdit(duration, setDuration);
  const [showShareCard, setShowShareCard] = useState(false);
  // Fixed for the screen's life: whether this build has the native module at all.
  const [canShareImage] = useState(isImageShareAvailable);
  const share = useShareCaptions(sessionId, { notes, mood });
  const completion = useSessionCompletion(sessionId);

  useEffect(() => {
    sessionService.getSession(sessionId).then((s) => {
      setSession(s);
      setMood(s.mood ?? 'good');
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={palette.brand[500]} size="large" style={styles.loading} />
      </SafeAreaView>
    );
  }

  const busy = completion.saving || (completion.generating && !completion.debrief);
  const imageShareApplies = canShareImage && session?.sessionType === 'strength' && session.sets.some((st) => st.isCompleted);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.fill} behavior="padding">
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.trophyBlock}>
          <Trophy size={56} weight="fill" color={palette.brand[400]} style={styles.trophyIcon} />
          <Text style={styles.doneTitle}>{t('sessionSummary.sessionComplete')}</Text>
          <Text style={styles.doneSubtitle}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </Text>
        </View>

        <SummaryStatsRow duration={duration} stats={summaryStats(session)} onEditDuration={durationEdit.open} />
        {session && <PointsCard session={session} />}
        <PrRecapCards prs={prs} />
        <ExerciseBreakdownCard session={session} />

        {/* Post-session mood */}
        <Card style={styles.cardSpacing}>
          <Text style={styles.cardLabel}>HOW WAS THE WORKOUT?</Text>
          <MoodPicker value={mood} onChange={setMood} />
        </Card>

        {/* Notes */}
        <Card style={styles.cardSpacing}>
          <Text style={styles.cardLabel}>{t('sessionSummary.sessionNotes').toUpperCase()}</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder={t('sessionSummary.addNotes')}
            placeholderTextColor={palette.gray[500]}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Card>

        <ShareCaptionCard share={share} canShareImage={!!imageShareApplies} onOpenImageShare={() => setShowShareCard(true)} />

        {/* The coach's read of the session that was just saved. Appears in place,
            below the summary the athlete is already looking at, rather than as a
            modal over it. */}
        {completion.debrief && (
          <SessionDebriefCard
            debrief={completion.debrief}
            notePending={completion.notePending && !completion.debrief.coachNote}
            style={styles.debriefCard}
          />
        )}

        {/* Save — becomes Continue once the debrief is on screen. The athlete is
            never held by a note that is still being written; leaving early just
            means they read it from the session in their history instead. */}
        <TouchableOpacity
          style={[styles.saveBtn, (busy) && styles.saveBtnDisabled]}
          onPress={completion.debrief ? completion.continueHome : () => completion.save({ notes, mood, durationMinutes: duration })}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel={completion.debrief ? t('common.continue') : t('sessionSummary.done')}
        >
          {busy ? (
            <View style={styles.saveBtnInner}>
              <ActivityIndicator color={palette.white} size="small" style={styles.saveSpinner} />
              <Text style={styles.saveBtnText}>
                {completion.generating ? t('sessionSummary.analyzingSession') : t('common.saving')}
              </Text>
            </View>
          ) : (
            <Text style={styles.saveBtnText}>
              {completion.debrief ? t('common.continue') : t('sessionSummary.done')}
            </Text>
          )}
        </TouchableOpacity>

      </ScrollView>
      </KeyboardAvoidingView>

      <DurationEditModal edit={durationEdit} />

      {session && (
        <ShareCardModal
          visible={showShareCard}
          onClose={() => setShowShareCard(false)}
          sets={session.sets}
          date={safeLocaleDateString(new Date(`${session.date.slice(0, 10)}T12:00:00`), LANGUAGE_LOCALES[i18n.language] ?? 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
          durationMinutes={duration}
          prs={prs ?? []}
          exName={exName}
        />
      )}
    </SafeAreaView>
  );
};
