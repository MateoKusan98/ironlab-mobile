import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pedometer } from 'expo-sensors';
import { localDateStr } from '../../../utils/localDate';

const STEPS_DATE_KEY = '@ironlab_steps_date';
const STEPS_COUNT_KEY = '@ironlab_steps_count';

/** Today's step count, live. `available` is false without a sensor or permission. */
export function useStepCounter() {
  const [steps, setSteps] = useState(0);
  const [available, setAvailable] = useState(false);
  const baseRef = useRef(0);

  useEffect(() => {
    let sub: ReturnType<typeof Pedometer.watchStepCount> | null = null;
    const today = localDateStr();
    const init = async () => {
      try {
        const ok = await Pedometer.isAvailableAsync();
        if (!ok) { setAvailable(false); return; }

        // Motion / activity-recognition permission is required on both
        // platforms (and is a runtime "dangerous" permission on Android).
        const perm = await Pedometer.requestPermissionsAsync();
        if (!perm.granted) { setAvailable(false); return; }
        setAvailable(true);

        if (Platform.OS === 'ios') {
          // iOS can query the OS for today's steps since midnight — this is
          // authoritative and already survives app restarts.
          const start = new Date();
          start.setHours(0, 0, 0, 0);
          const result = await Pedometer.getStepCountAsync(start, new Date());
          baseRef.current = result.steps;
          setSteps(result.steps);
        } else {
          // Android has no historical query, and watchStepCount only counts
          // from the subscription point — so it resets to 0 on every restart.
          // Restore today's running total from storage; start fresh on a new day.
          const [savedDate, savedCount] = await Promise.all([
            AsyncStorage.getItem(STEPS_DATE_KEY),
            AsyncStorage.getItem(STEPS_COUNT_KEY),
          ]);
          const restored = savedDate === today ? (parseInt(savedCount ?? '0', 10) || 0) : 0;
          baseRef.current = restored;
          setSteps(restored);
        }

        // Live updates work on both platforms (counts steps since this point).
        sub = Pedometer.watchStepCount((update) => {
          const total = baseRef.current + update.steps;
          setSteps(total);
          // Persist Android's total so it's remembered across restarts.
          if (Platform.OS !== 'ios') {
            AsyncStorage.multiSet([
              [STEPS_DATE_KEY, today],
              [STEPS_COUNT_KEY, String(total)],
            ]).catch(() => {});
          }
        });
      } catch {
        setAvailable(false);
      }
    };
    init();
    return () => { sub?.remove(); };
  }, []);

  return { steps, available };
}
