import { useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { sessionService } from '../../../services/session.service';
import { BarLoading } from '../../../services/ai-coach.service';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { localDateStr } from '../../../utils/localDate';
import { ReadinessForm } from './useReadinessForm';
import { PlannedExercise } from './parsePlanExercises';

type Options = { form: ReadinessForm; plannedExercises: PlannedExercise[]; barLoading: BarLoading | null };

/**
 * Create today's session from the readiness answers and open the workout. An unfinished
 * session is never silently dropped: the athlete chooses to resume it or end it first.
 */
export function useStartWorkout({ form, plannedExercises, barLoading }: Options) {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [loading, setLoading] = useState(false);
  const planned = plannedExercises.length ? plannedExercises : undefined;

  const doCreateSession = async () => {
    setLoading(true);
    try {
      const today = localDateStr();
      const session = await sessionService.createSession({
        date: today,
        bodyweight: form.bodyweight ? parseFloat(form.bodyweight) : undefined,
        sleepHours: form.sleepHours ? parseFloat(form.sleepHours) : undefined,
        energyLevel: form.energyLevel,
        mood: form.mood,
      });
      navigation.replace('ActiveWorkout', { sessionId: session.id, plannedExercises: planned, barLoading });
    } catch {
      Alert.alert(t('common.error'), t('session.couldNotStart'));
    } finally {
      setLoading(false);
    }
  };

  const start = async () => {
    try {
      const active = await sessionService.getActiveSession();
      if (active) {
        Alert.alert(
          t('session.workoutInProgress'),
          'You have an unfinished workout. Starting a new one will end it.',
          [
            { text: t('session.resumeWorkout'), style: 'cancel', onPress: () => navigation.replace('ActiveWorkout', { sessionId: active.id, plannedExercises: planned, barLoading }) },
            {
              text: t('session.endAndStart'),
              style: 'destructive',
              onPress: async () => {
                await sessionService.cancelSession(active.id).catch(() => { });
                await doCreateSession();
              },
            },
          ],
        );
        return;
      }
    } catch {
      // No active session or network error — proceed normally
    }
    await doCreateSession();
  };

  return { loading, start };
}
