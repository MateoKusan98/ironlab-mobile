import { RootStackParamList } from '../../../navigation/AppNavigator';

export type PlannedExercise = NonNullable<RootStackParamList['ActiveWorkout']['plannedExercises']>[number];

/**
 * Fallback for plans without structured JSON: read "**Name** 3×5 @ 100kg RPE 8" lines
 * (plus an optional "*cue*" line under each) out of the markdown plan text.
 */
export function parsePlanExercises(plan: string): PlannedExercise[] {
  const exercises: PlannedExercise[] = [];
  const lines = plan.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('**COACH')) continue;
    if (!line.startsWith('**') || (!line.includes('×') && !line.includes('x'))) continue;

    const nameMatch = line.match(/^\*\*([^*]+)\*\*/);
    if (!nameMatch) continue;
    const name = nameMatch[1].trim();

    const srMatch = line.match(/(\d+)\s*[×x]\s*(\d+)/);
    if (!srMatch) continue;

    const numWeightMatch = line.match(/@\s*([\d.]+)\s*kg/i);
    // "@ work up" = no load given, same as bodyweight; must match the server parser (plan-parsing NO_LOAD) or the exercise vanishes.
    const bwMatch = line.match(/@\s*(?:bodyweight|body\s*weight|bw|work\s*up)\b/i);
    const weight = numWeightMatch ? parseFloat(numWeightMatch[1]) : bwMatch ? 0 : null;
    if (weight === null) continue;

    const rpeMatch = line.match(/\bRPE\s*([\d.]+)/i);
    const cue = lines[i + 1]?.trim().match(/^\*([^*]+)\*$/)?.[1];

    exercises.push({
      name,
      sets: parseInt(srMatch[1]),
      reps: parseInt(srMatch[2]),
      weight,
      rpe: rpeMatch ? parseFloat(rpeMatch[1]) : undefined,
      cue: cue ?? undefined,
    });
  }
  return exercises;
}
