import { WorkoutSession } from '../../../services/session.service';

type SessionSet = WorkoutSession['sets'][number];

/** Exercises touched, completed sets, and tonnage (kg) of completed sets. */
export function summaryStats(session: WorkoutSession | null) {
  if (!session) return { exercises: 0, totalSets: 0, totalVolume: 0 };
  const exerciseNames = [...new Set(session.sets.map((s) => s.exerciseName))];
  const completedSets = session.sets.filter((s) => s.isCompleted);
  const totalVolume = completedSets.reduce((acc, s) => {
    return acc + ((s.weightUsed ?? 0) * (s.repsCompleted ?? 0));
  }, 0);
  return { exercises: exerciseNames.length, totalSets: completedSets.length, totalVolume };
}

/** The set with the most weight × reps — what the breakdown shows as "Top". */
export function topSetByVolume(sets: SessionSet[]): SessionSet | undefined {
  return sets.reduce((best, s) => {
    const vol = (s.weightUsed ?? 0) * (s.repsCompleted ?? 0);
    const bestVol = (best?.weightUsed ?? 0) * (best?.repsCompleted ?? 0);
    return vol > bestVol ? s : best;
  }, sets[0]);
}
