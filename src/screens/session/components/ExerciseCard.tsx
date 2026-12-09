import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { palette } from '../../../theme';
import { ExerciseCue } from '../../../services/exerciseCue.service';
import { BarLoading, InSessionAdjustment } from '../../../services/ai-coach.service';
import { plateSetFor, prescribedInUnit, unitLabel } from '../../../units/weight';
import { useLiftingUnit } from '../../../units/useLiftingUnit';
import type { LastPerformance } from '../../../services/session.service';
import { Exercise, LocalSet } from '../workoutState';
import { openTutorial } from '../exerciseCatalog';
import { styles } from '../ActiveWorkoutScreen.styles';
import { ExerciseCueList } from './ExerciseCueList';
import { SetRow } from './SetRow';
import { ExerciseReview } from './ExerciseReview';
import { LoadAdjustCard } from './LoadAdjustCard';
import { LastTimeLine } from './LastTimeLine';
import { WarmupStrip } from './WarmupStrip';
import { QuickRpeChips } from './QuickRpeChips';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { X, ArrowsLeftRight, CaretDown, CaretUp, Info, Play } from 'phosphor-react-native';

/** The handlers an exercise card needs, all addressed by this card's exercise index. */
export interface ExerciseCardActions {
  toggleExpand: (exIdx: number) => void;
  toggleWarmup: (exIdx: number, weight: number) => void;
  openSubstitute: (exIdx: number) => void;
  removeExercise: (exIdx: number) => void;
  openRpeGuide: () => void;
  updateSetField: (exIdx: number, setIdx: number, field: keyof LocalSet, value: string) => void;
  maybePromptPrefill: (exIdx: number, setIdx: number, field: 'weight' | 'rpe') => void;
  handleRpeFocus: () => void;
  removeSet: (exIdx: number, setIdx: number) => void;
  /** `rpe` is the one-tap path: rate and tick together (QuickRpeChips). */
  completeSet: (exIdx: number, setIdx: number, rpe?: string) => void;
  uncompleteSet: (exIdx: number, setIdx: number) => void;
  addSet: (exIdx: number) => void;
  updateExerciseField: (exIdx: number, field: 'techniqueRating' | 'exerciseNotes', value: number | string) => void;
  applyAdjustment: () => void;
  dismissAdjustment: () => void;
}

export interface ExerciseCardCueForm {
  cues: ExerciseCue[];
  open: boolean;
  newCueText: string;
  savingCue: boolean;
  setNewCueText: (text: string) => void;
  openForm: () => void;
  closeForm: () => void;
  save: () => void;
  remove: (cue: ExerciseCue) => void;
}

export interface ExerciseCardProps {
  exercise: Exercise;
  exIdx: number;
  exName: (name: string) => string;
  barLoading: BarLoading | null | undefined;
  /** The live load cut, when it belongs to this exercise. */
  adjustment: InSessionAdjustment | null;
  /** What the athlete did the previous time they trained this movement, if ever. */
  lastTime?: LastPerformance;
  cueForm: ExerciseCardCueForm;
  actions: ExerciseCardActions;
}

/**
 * One exercise in the live workout: its header and actions, cues, sets, the in-session
 * load cut, and the self-report.
 *
 * Split out of ActiveWorkoutScreen (2026-10-06, a move with no behaviour change).
 */
export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise: ex, exIdx, exName, barLoading, adjustment, lastTime, cueForm, actions,
}) => {
  const { t } = useTranslation();
  const unit = useLiftingUnit();
  const plateSet = plateSetFor(barLoading, unit);
  // One-tap rating only on the set the athlete is about to do, and only once it has
  // something to log — completeSet refuses an empty set.
  const nextSetIdx = ex.sets.findIndex((s) => !s.isCompleted);
  const nextSet = ex.sets[nextSetIdx];
  const showQuickRpe = !!nextSet && (!!nextSet.reps || !!nextSet.weight);
  return (
    <View style={styles.exerciseCard}>
      {/* Exercise Header */}
      <TouchableOpacity accessibilityRole="button" style={styles.exerciseHeader} onPress={() => actions.toggleExpand(exIdx)}>
        <View style={styles.exerciseLeft}>
          <Text style={styles.exerciseName}>{exName(ex.name)}</Text>
          <Text style={styles.exerciseMeta}>
            {ex.sets.filter((s) => s.isCompleted).length}/{ex.sets.length} sets
          </Text>
          {lastTime && <LastTimeLine lastTime={lastTime} exerciseName={ex.name} />}
        </View>
        <TouchableOpacity
          onPress={() => openTutorial(ex.name)}
          style={styles.tutorialBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={t('activeWorkout.watchTutorial', { defaultValue: 'Watch exercise tutorial' })}
        >
          <InlineIcon icon={Play} style={styles.tutorialBtnText} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => actions.openSubstitute(exIdx)}
          style={styles.substituteBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={t('activeWorkout.substituteExercise', { defaultValue: 'Substitute exercise' })}
        >
          <InlineIcon icon={ArrowsLeftRight} style={styles.substituteBtnText} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => actions.removeExercise(exIdx)}
          style={styles.removeBtn}
          accessibilityRole="button"
          accessibilityLabel={t('activeWorkout.removeExercise', { defaultValue: 'Remove exercise' })}
        >
          <InlineIcon icon={X} style={styles.removeBtnText} />
        </TouchableOpacity>
        <InlineIcon icon={ex.isExpanded ? CaretUp : CaretDown} style={styles.chevron} />
      </TouchableOpacity>

      {ex.isExpanded && (
        <>
          {/* Coaching cue from the plan — kept visible while logging so the
              user knows the technique focus for this exercise. */}
          {ex.cue ? <Text style={styles.exerciseCue}>"{ex.cue}"</Text> : null}

          <ExerciseCueList
            cues={cueForm.cues}
            formOpen={cueForm.open}
            newCueText={cueForm.newCueText}
            savingCue={cueForm.savingCue}
            onChangeCueText={cueForm.setNewCueText}
            onOpenForm={cueForm.openForm}
            onCloseForm={cueForm.closeForm}
            onSave={cueForm.save}
            onDelete={cueForm.remove}
          />

          <WarmupStrip
            exercise={ex}
            plateSet={plateSet}
            onToggle={(weight) => actions.toggleWarmup(exIdx, weight)}
          />

          {/* Column Headers */}
          <View style={styles.colHeaders}>
            <Text style={[styles.colHeader, { width: 30 }]}>{t('activeWorkout.set')}</Text>
            <Text style={[styles.colHeader, { flex: 1 }]}>{t('activeWorkout.weightIn', { unit: unitLabel(unit), defaultValue: 'WEIGHT ({{unit}})' })}</Text>
            <Text style={[styles.colHeader, { flex: 1 }]}>{t('activeWorkout.repsLabel')}</Text>
            <TouchableOpacity
              accessibilityRole="button"
              style={{ width: 50, flexDirection: 'row', alignItems: 'center', gap: 2 }}
              onPress={actions.openRpeGuide}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.colHeader}>{t('activeWorkout.rpeLabel')}</Text>
              <InlineIcon icon={Info} weight="fill" style={{ fontSize: 13, color: palette.brand[400] }} />
            </TouchableOpacity>
            <View style={{ width: 70 }} />
          </View>

          {/* Sets */}
          {ex.sets.map((set, setIdx) => {
            // Draw the bar once per prescribed load rather than under every
            // row: 3×5 @ 152.5 is one stack to build, while a top single
            // with a back-off is genuinely two.
            // An accepted in-session cut changes the bar the athlete has to
            // build, so the stack draws that; the prescription it replaced stays
            // recorded on targetWeight.
            // In the athlete's unit, on the same step as the weight printed in the row.
            const barKg = set.adjustedWeight ?? set.targetWeight;
            const barWeight = barKg != null ? prescribedInUnit(barKg, unit) : undefined;
            const prevKg = ex.sets[setIdx - 1]?.adjustedWeight ?? ex.sets[setIdx - 1]?.targetWeight;
            const showPlates = !!ex.barLoaded && !!barWeight && barKg !== prevKg;
            return (
              <React.Fragment key={set.uid}>
                <SetRow
                  set={set}
                  showPlates={showPlates}
                  barWeight={barWeight}
                  plateSet={plateSet}
                  onChangeField={(field, v) => actions.updateSetField(exIdx, setIdx, field, v)}
                  onEndEditing={(field) => actions.maybePromptPrefill(exIdx, setIdx, field)}
                  onRpeFocus={actions.handleRpeFocus}
                  onRemove={() => actions.removeSet(exIdx, setIdx)}
                  onComplete={() => actions.completeSet(exIdx, setIdx)}
                  onUncomplete={() => actions.uncompleteSet(exIdx, setIdx)}
                />
                {showQuickRpe && setIdx === nextSetIdx && (
                  <QuickRpeChips targetRpe={set.targetRpe} onLog={(rpe) => actions.completeSet(exIdx, setIdx, rpe)} />
                )}
              </React.Fragment>
            );
          })}

          {/* The mid-session load cut, under the exercise it applies to. */}
          {adjustment && (
            <LoadAdjustCard
              adjustment={adjustment}
              exerciseName={exName(ex.name)}
              onApply={actions.applyAdjustment}
              onDismiss={actions.dismissAdjustment}
            />
          )}

          {/* Add Set */}
          <TouchableOpacity accessibilityRole="button" style={styles.addSetBtn} onPress={() => actions.addSet(exIdx)}>
            <Text style={styles.addSetBtnText}>{t('activeWorkout.addSet')}</Text>
          </TouchableOpacity>

          {ex.sets.some((s) => s.isCompleted) && (
            <ExerciseReview
              exercise={ex}
              onRate={(n) => actions.updateExerciseField(exIdx, 'techniqueRating', n)}
              onChangeNotes={(v) => actions.updateExerciseField(exIdx, 'exerciseNotes', v)}
            />
          )}
        </>
      )}
    </View>
  );
};
