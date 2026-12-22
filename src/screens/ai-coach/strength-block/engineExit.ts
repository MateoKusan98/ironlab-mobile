import { Alert } from 'react-native';
import type { TFunction } from 'i18next';
import { aiCoachService, AICoachProfileData, StrengthV2Exit } from '../../../services/ai-coach.service';

/**
 * Settings must say so BEFORE a save takes the athlete off the block program.
 *
 * 2026-12-22 audit: v2 runs only for a strength athlete on 5+ training days, and a save
 * of four days or a hypertrophy focus silently switched the athlete to the other engine
 * mid-block. The server answers with the same rule the engine runs (engine-exit.ts), so
 * this never guesses which edits matter.
 */
export function engineExitMessage(exit: Extract<StrengthV2Exit, { leavesStrengthV2: true }>, t: TFunction): string {
  const why = exit.reason === 'training_days'
    ? t('strengthBlock.exitDays', { count: exit.minTrainingDays, defaultValue: 'The block program needs {{count}} training days a week.' })
    : exit.reason === 'focus'
      ? t('strengthBlock.exitFocus', { defaultValue: 'The block program is for a strength focus.' })
      : t('strengthBlock.exitEngine', { defaultValue: 'This switches the engine that builds your sessions.' });
  return `${why} ${t('strengthBlock.exitConsequence', {
    defaultValue: 'Saving ends your current block: from the next session on, the coach builds a different program.',
  })}`;
}

/**
 * True when the save may go ahead: the change keeps the athlete on v2, or they confirmed.
 * A failed check lets the save through — settings must never become unsavable because a
 * warning could not be fetched.
 */
export async function confirmEngineExit(payload: AICoachProfileData, t: TFunction): Promise<boolean> {
  let exit: StrengthV2Exit;
  try {
    exit = await aiCoachService.checkStrengthV2Exit(payload);
  } catch {
    return true;
  }
  if (!exit.leavesStrengthV2) return true;
  const message = engineExitMessage(exit, t);
  return new Promise((resolve) => {
    Alert.alert(
      t('strengthBlock.exitTitle', { defaultValue: 'Leave your block program?' }),
      message,
      [
        { text: t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
        { text: t('strengthBlock.exitConfirm', { defaultValue: 'Save anyway' }), style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
