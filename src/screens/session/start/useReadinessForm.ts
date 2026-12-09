import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ReadinessMarker } from './readinessMarker';

type ReadinessErrors = { sleep?: string; bodyweight?: string };
type LastReadiness = { lastBodyweight?: number | null; avgSleepHours?: number | null } | null;

/** Today's readiness answers (mood, energy, bodyweight, sleep) and their validation. */
export function useReadinessForm() {
  const { t } = useTranslation();
  const [bodyweight, setBodyweightRaw] = useState('');
  const [sleepHours, setSleepHoursRaw] = useState('');
  const [energyLevel, setEnergyLevel] = useState(3);
  const [mood, setMood] = useState('good');
  const [errors, setErrors] = useState<ReadinessErrors>({});

  // Typing into a field clears that field's error.
  const setBodyweight = (v: string) => {
    setBodyweightRaw(v);
    if (errors.bodyweight) setErrors((e) => ({ ...e, bodyweight: undefined }));
  };
  const setSleepHours = (v: string) => {
    setSleepHoursRaw(v);
    if (errors.sleep) setErrors((e) => ({ ...e, sleep: undefined }));
  };

  /** Pre-fill from the last session. */
  const prefill = (readiness: LastReadiness) => {
    if (readiness?.lastBodyweight != null) setBodyweightRaw(String(readiness.lastBodyweight));
    if (readiness?.avgSleepHours != null) setSleepHoursRaw(String(readiness.avgSleepHours));
  };

  /** Restore the answers already given for the pending workout. */
  const restore = (marker: ReadinessMarker) => {
    if (marker.mood) setMood(marker.mood);
    if (typeof marker.energyLevel === 'number') setEnergyLevel(marker.energyLevel);
    if (marker.sleepHours) setSleepHoursRaw(marker.sleepHours);
    if (marker.bodyweight) setBodyweightRaw(marker.bodyweight);
  };

  const validate = (): boolean => {
    const newErrors: ReadinessErrors = {};
    const sleep = parseFloat(sleepHours);
    const bw = parseFloat(bodyweight);
    if (!sleepHours || isNaN(sleep) || sleep <= 0 || sleep > 24) {
      newErrors.sleep = t('session.readinessRequired');
    }
    if (!bodyweight || isNaN(bw) || bw <= 0) {
      newErrors.bodyweight = t('session.bodyweightRequired');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return {
    bodyweight, setBodyweight, sleepHours, setSleepHours, energyLevel, setEnergyLevel, mood, setMood,
    errors, prefill, restore, validate,
  };
}

export type ReadinessForm = ReturnType<typeof useReadinessForm>;
