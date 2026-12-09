import React from 'react';
import { View, Text, TextInput, Image, TouchableOpacity, ActivityIndicator, StyleProp, ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Video, X, Plus } from 'phosphor-react-native';
import { ExerciseAutocomplete } from '../../../components/ExerciseAutocomplete';
import { palette } from '../../../theme';
import { MAX_PHOTOS } from './mediaPicking';
import { styles } from './formCheck.styles';

const REMOVE_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

/** The small ✕ on a picked photo (`size` 12) or the whole media preview (14). */
export const RemoveMediaButton: React.FC<{ onPress: () => void; style: StyleProp<ViewStyle>; size: number }> = ({ onPress, style, size }) => {
  const { t } = useTranslation();
  return (
    <TouchableOpacity
      style={style}
      onPress={onPress}
      hitSlop={REMOVE_HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={t('a11y.removeMedia', { defaultValue: 'Remove attachment' })}
    >
      <X size={size} weight="bold" color={palette.white} />
    </TouchableOpacity>
  );
};

/** Picked photos as thumbnails plus an "add" tile until MAX_PHOTOS is reached. */
export const PhotoGrid: React.FC<{ uris: string[]; onAdd: () => void; onRemove: (index: number) => void }> = ({ uris, onAdd, onRemove }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.photoGrid}>
      {uris.map((uri, i) => (
        <View key={i} style={styles.photoThumb}>
          <Image source={{ uri }} style={styles.photoImg} />
          <RemoveMediaButton style={styles.photoRemove} size={12} onPress={() => onRemove(i)} />
        </View>
      ))}
      {uris.length < MAX_PHOTOS && (
        <TouchableOpacity accessibilityRole="button" style={styles.photoAdd} onPress={onAdd}>
          <Plus size={24} weight="bold" color={palette.gray[500]} />
          <Text style={styles.photoAddLabel}>{t('formCheck.addPhoto')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

/** "Or upload a video" — offered only while no photos are picked (they are alternatives). */
export const VideoPickButton: React.FC<{ onPress: () => void }> = ({ onPress }) => {
  const { t } = useTranslation();
  return (
    <TouchableOpacity accessibilityRole="button" style={styles.videoPickBtn} onPress={onPress}>
      <Video size={18} weight="bold" color={palette.brand[400]} />
      <Text style={styles.videoPickLabel}>{t('formCheck.orUploadVideo')}</Text>
    </TouchableOpacity>
  );
};

/** Placeholder shown for a picked video that is not previewed inline. */
export const VideoSelectedPlaceholder: React.FC = () => {
  const { t } = useTranslation();
  return (
    <View style={styles.videoPlaceholder}>
      <Video size={36} weight="fill" color={palette.brand[400]} />
      <Text style={styles.videoLabel}>{t('formCheck.videoSelected')}</Text>
    </View>
  );
};

type ExerciseNotesProps = {
  exercise: string;
  onExerciseChange: (value: string) => void;
  exerciseOptions: string[];
  /** Rendered between the exercise and notes fields (the AI tab's camera-angle tip). */
  between?: React.ReactNode;
  notes: string;
  onNotesChange: (value: string) => void;
  notesLabel: string;
  notesPlaceholder: string;
};

export const ExerciseAndNotesFields: React.FC<ExerciseNotesProps> = ({
  exercise, onExerciseChange, exerciseOptions, between, notes, onNotesChange, notesLabel, notesPlaceholder,
}) => {
  const { t } = useTranslation();
  return (
    <>
      <Text style={styles.inputLabel}>{t('formCheck.exercise')}</Text>
      <ExerciseAutocomplete
        value={exercise}
        onChangeText={onExerciseChange}
        options={exerciseOptions}
        placeholder={t('formCheck.exerciseSearchPlaceholder')}
      />
      {between}
      <Text style={styles.inputLabel}>{notesLabel}</Text>
      <TextInput
        style={[styles.input, styles.inputMulti]}
        value={notes}
        onChangeText={onNotesChange}
        placeholder={notesPlaceholder}
        placeholderTextColor={palette.gray[600]}
        multiline
        numberOfLines={3}
      />
    </>
  );
};

export const PrimaryButton: React.FC<{ label: string; busy: boolean; disabled: boolean; onPress: () => void }> = ({
  label, busy, disabled, onPress,
}) => (
  <TouchableOpacity
    accessibilityRole="button"
    style={[styles.primaryBtn, disabled && styles.primaryBtnDisabled]}
    onPress={onPress}
    disabled={disabled}
  >
    {busy ? (
      <ActivityIndicator size="small" color={palette.black} />
    ) : (
      <Text style={styles.primaryBtnText}>{label}</Text>
    )}
  </TouchableOpacity>
);
