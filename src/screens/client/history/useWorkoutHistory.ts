import { useCallback, useEffect, useState } from 'react';
import { sessionService, WorkoutSession } from '../../../services/session.service';
import { aiCoachService } from '../../../services/ai-coach.service';
import { plannedDayIndices } from './historyWeek';

// Enough for months of weekly paging without a second request.
const HISTORY_FETCH_LIMIT = 200;

/** Completed sessions plus the planned training days (for the hollow "planned" dots). */
export function useWorkoutHistory() {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [plannedDays, setPlannedDays] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [data, plan] = await Promise.all([
        sessionService.getSessions(HISTORY_FETCH_LIMIT),
        // No plan (no AI coach) just means no planned dots.
        aiCoachService.getPlan().catch(() => null),
      ]);
      setSessions(data.filter((s) => s.status === 'completed'));
      if (plan?.trainingDays) setPlannedDays(plannedDayIndices(plan.trainingDays));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { sessions, plannedDays, loading, refreshing, refresh: () => load(true) };
}
