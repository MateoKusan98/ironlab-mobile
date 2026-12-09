import { useState } from 'react';
import { aiCoachService, BarLoading } from '../../../services/ai-coach.service';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { PlannedExercise, parsePlanExercises } from './parsePlanExercises';

type PlanResult = Awaited<ReturnType<typeof aiCoachService.getPlan>>;
type StartParams = RootStackParamList['StartSession'];

/** What step 2 shows about today's workout, filled from whichever plan result arrives. */
export function usePlanPreview(params: StartParams | undefined) {
  const [plannedExercises, setPlannedExercises] = useState<PlannedExercise[]>(() => {
    if (params?.nextSessionJson?.exercises?.length) {
      return params.nextSessionJson.exercises;
    }
    if (params?.plan) {
      return parsePlanExercises(params.plan);
    }
    return [];
  });
  const [cycleInfo, setCycleInfo] = useState<{ week: number; session: number; total: number } | null>(null);
  // Competition / PR-test countdown. Set on the AI Coach plan screen; surfaced here
  // so the athlete actually sees how close the meet is on every single session.
  const [comp, setComp] = useState<{ date: string; type: string | null } | null>(null);
  const [coachsCall, setCoachsCall] = useState<string | undefined>(params?.nextSessionJson?.coachsCall);
  // The athlete's bar and plates, resolved from their equipment profile server-side.
  // Carried into the workout screen so a prescribed load can be drawn as the stack
  // that makes it. Null/absent simply means no drawing.
  const [barLoading, setBarLoading] = useState<BarLoading | null>(null);

  const applyPlanResult = (result: PlanResult) => {
    if (result.nextSessionJson?.exercises?.length) {
      setPlannedExercises(result.nextSessionJson.exercises);
    } else if (result.plan) {
      setPlannedExercises(parsePlanExercises(result.plan));
    }
    setCoachsCall(result.nextSessionJson?.coachsCall);
    setBarLoading(result.barLoading);
    setComp(result.competitionDate ? { date: result.competitionDate, type: result.competitionType } : null);
    if (result.trainingWeek && result.sessionInWeek && result.sessionsPerCycle) {
      setCycleInfo({ week: result.trainingWeek, session: result.sessionInWeek, total: result.sessionsPerCycle });
    }
  };

  return { plannedExercises, cycleInfo, comp, coachsCall, barLoading, applyPlanResult };
}

export type PlanPreview = ReturnType<typeof usePlanPreview>;
