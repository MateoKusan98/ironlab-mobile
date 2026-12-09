import React from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Camera, ChatCircle } from 'phosphor-react-native';
import { PostVideo } from '../../../components/PostVideo';
import { useExerciseName } from '../../../hooks/useExerciseName';
import { getLiftFamily } from '../../../i18n/exerciseNames';
import { theme, palette } from '../../../theme';
import { AIResultCard, CameraAngleTip, CoachRequestCard } from './FormCheckCards';
import {
  ExerciseAndNotesFields, PhotoGrid, PrimaryButton, RemoveMediaButton, VideoPickButton, VideoSelectedPlaceholder,
} from './FormFields';
import { AiFormCheck } from './useAiFormCheck';
import { CoachFormCheck } from './useCoachFormCheck';
import { CommunityFormCheck } from './useCommunityFormCheck';
import { styles } from './formCheck.styles';

type TabProps<T> = { check: T; exerciseOptions: string[] };

const TabScroll: React.FC<{ hint: string; children: React.ReactNode }> = ({ hint, children }) => (
  <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
    <Text style={styles.hint}>{hint}</Text>
    {children}
    <View style={styles.tabBottomSpacer} />
  </ScrollView>
);

export const AICheckTab: React.FC<TabProps<AiFormCheck>> = ({ check, exerciseOptions }) => {
  const { t } = useTranslation();
  const { canonical } = useExerciseName();
  const hasMedia = check.images.length > 0 || !!check.video;
  // Camera-angle tip for the big three lifts.
  const family = getLiftFamily(canonical(check.exercise.trim()));

  return (
    <TabScroll hint={t('formCheck.aiHint')}>
      {check.video ? (
        <View style={styles.mediaPreview}>
          <VideoSelectedPlaceholder />
          <RemoveMediaButton style={styles.mediaRemove} size={14} onPress={check.removeVideo} />
        </View>
      ) : (
        <>
          <PhotoGrid uris={check.images} onAdd={check.addPhotos} onRemove={check.removePhoto} />
          {check.images.length === 0 && <VideoPickButton onPress={check.chooseVideo} />}
        </>
      )}

      <ExerciseAndNotesFields
        exercise={check.exercise}
        onExerciseChange={check.setExercise}
        exerciseOptions={exerciseOptions}
        between={family ? <CameraAngleTip family={family} /> : null}
        notes={check.notes}
        onNotesChange={check.setNotes}
        notesLabel={t('formCheck.notesOptional')}
        notesPlaceholder={t('formCheck.notesPlaceholder')}
      />

      <PrimaryButton
        label={t('formCheck.analyzeBtn')}
        busy={check.analyzing}
        disabled={check.analyzing || !hasMedia || !check.exercise.trim()}
        onPress={check.analyze}
      />

      {check.result && <AIResultCard analysis={check.result} />}
    </TabScroll>
  );
};

export const CoachCheckTab: React.FC<TabProps<CoachFormCheck>> = ({ check, exerciseOptions }) => {
  const { t } = useTranslation();
  return (
    <TabScroll hint={t('formCheck.coachHint')}>
      {check.media ? (
        <View style={styles.mediaPreview}>
          {check.media.type === 'image' ? (
            <Image source={{ uri: check.media.uri }} style={styles.mediaImg} resizeMode="cover" />
          ) : (
            <VideoSelectedPlaceholder />
          )}
          <RemoveMediaButton style={styles.mediaRemove} size={14} onPress={check.clearMedia} />
        </View>
      ) : (
        <TouchableOpacity accessibilityRole="button" style={styles.mediaPickerBtn} onPress={check.chooseMedia}>
          <Camera size={28} weight="bold" color={palette.gray[500]} />
          <Text style={styles.mediaPickerLabel}>{t('formCheck.addMedia')}</Text>
          <Text style={styles.mediaPickerSub}>{t('formCheck.tapToSelect')}</Text>
        </TouchableOpacity>
      )}

      <ExerciseAndNotesFields
        exercise={check.exercise}
        onExerciseChange={check.setExercise}
        exerciseOptions={exerciseOptions}
        notes={check.notes}
        onNotesChange={check.setNotes}
        notesLabel={t('formCheck.notesCoach')}
        notesPlaceholder={t('formCheck.coachNotesPlaceholder')}
      />

      <PrimaryButton
        label={t('formCheck.submitBtn')}
        busy={check.submitting}
        disabled={check.submitting || !check.media || !check.exercise.trim()}
        onPress={check.submit}
      />

      {(check.myRequests.length > 0 || check.loadingRequests) && (
        <>
          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>{t('formCheck.yourSubmissions')}</Text>
          {check.loadingRequests ? (
            <ActivityIndicator color={palette.brand[400]} style={styles.requestsLoading} />
          ) : (
            check.myRequests.map((r) => <CoachRequestCard key={r.id} req={r} />)
          )}
        </>
      )}
    </TabScroll>
  );
};

export const CommunityCheckTab: React.FC<TabProps<CommunityFormCheck>> = ({ check, exerciseOptions }) => {
  const { t } = useTranslation();
  const hasMedia = check.images.length > 0 || !!check.video;
  return (
    <TabScroll hint={t('formCheck.communityHint')}>
      {check.video ? (
        <View style={styles.mediaPreview}>
          <PostVideo uri={check.video} style={styles.communityVideo} />
          <RemoveMediaButton style={styles.mediaRemove} size={14} onPress={check.clearVideo} />
        </View>
      ) : (
        <>
          <PhotoGrid uris={check.images} onAdd={check.addPhotos} onRemove={check.removePhoto} />
          {check.images.length === 0 && <VideoPickButton onPress={check.chooseVideo} />}
        </>
      )}

      <ExerciseAndNotesFields
        exercise={check.exercise}
        onExerciseChange={check.setExercise}
        exerciseOptions={exerciseOptions}
        notes={check.notes}
        onNotesChange={check.setNotes}
        notesLabel={t('formCheck.notesOptional')}
        notesPlaceholder={t('formCheck.communityNotesPlaceholder')}
      />

      <PrimaryButton
        label={t('formCheck.postToCommunity')}
        busy={check.posting}
        disabled={check.posting || !hasMedia || !check.exercise.trim()}
        onPress={check.post}
      />

      <View style={styles.communityNote}>
        <ChatCircle size={16} weight="fill" color={theme.colors.textTertiary} />
        <Text style={styles.communityNoteText}>{t('formCheck.communityNote')}</Text>
      </View>
    </TabScroll>
  );
};
