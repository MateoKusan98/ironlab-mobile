import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { aiCoachService, BarLoading, CheckInView, NextSession, ReviewStatus } from '../../../services/ai-coach.service';
import { sessionService, TodaySummary } from '../../../services/session.service';
import { proposalsService, AIProposal } from '../../../services/proposals.service';
import { localDateStr } from '../../../utils/localDate';

/** How often to re-read the plan while the next session regenerates in the background. */
const REGENERATING_POLL_MS = 4000;

export type HomePlan = {
  nextSessionJson: NextSession | null;
  trainingDays: string[] | null;
  planText: string | null;
  missedSession: { day: string; lifts: string[] } | null;
  catchUpRecommendation: 'make_up' | 'skip' | null;
  nextScheduledDay: string | null;
  skipAheadDay: string | null;
  completedToday: boolean | null;
  regenerating: boolean | null;
  // The athlete's bar and plates, for drawing a prescribed load as the stack that
  // makes it. Carried into the workout screen on the resume path, which never
  // passes through StartSession.
  barLoading: BarLoading | null;
};

/**
 * Everything the Home dashboard reads from the server, re-read on every focus. Each
 * source fails independently to null — one missing card must never blank the screen.
 */
export function useHomeDashboard() {
  const today = localDateStr();
  const [plan, setPlan] = useState<HomePlan | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [planLoading, setPlanLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [proposal, setProposal] = useState<AIProposal | null>(null);
  const [todaySummary, setTodaySummary] = useState<TodaySummary | null>(null);
  const [checkIn, setCheckIn] = useState<CheckInView | null>(null);
  /**
   * Whether this athlete's sessions go through a coach. Rescheduling affordances
   * (make-up, train-anyway, skip-ahead) all ask for a DIFFERENT session than the one
   * that was approved, which needs its own review cycle — so for a coached athlete they
   * are hidden rather than left visible and inert.
   */
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus | null>(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [planRes, active, pending, summary, todaysCheckIn, review] = await Promise.all([
        aiCoachService.getPlan().catch(() => null),
        sessionService.getActiveSession().catch(() => null),
        proposalsService.getPending().catch(() => null),
        sessionService.getTodaySummary(today).catch(() => null),
        // Advisory: a failed read hides the card. The dashboard must never fail
        // to render because a check-in could not be fetched.
        aiCoachService.getCheckIn().catch(() => null),
        aiCoachService.getReviewStatus().catch(() => null),
      ]);
      setPlan(planRes ? { nextSessionJson: planRes.nextSessionJson, trainingDays: planRes.trainingDays, planText: planRes.plan, missedSession: planRes.missedSession, catchUpRecommendation: planRes.catchUpRecommendation, nextScheduledDay: planRes.nextScheduledDay, skipAheadDay: planRes.skipAheadDay, completedToday: planRes.completedToday, regenerating: planRes.regenerating, barLoading: planRes.barLoading } : null);
      setActiveSessionId(active?.id ?? null);
      setProposal(pending);
      setTodaySummary(summary);
      setCheckIn(todaysCheckIn);
      setReviewStatus(review);
    } finally {
      setPlanLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadDashboard(); }, [loadDashboard]));

  // While the next-session plan regenerates in the background, poll silently until it
  // lands so the spinner flips to the fresh workout without needing a manual pull-to-refresh.
  const regeneratingFlag = plan?.regenerating ?? false;
  useEffect(() => {
    if (!regeneratingFlag) return;
    const id = setInterval(() => { loadDashboard(); }, REGENERATING_POLL_MS);
    return () => clearInterval(id);
  }, [regeneratingFlag, loadDashboard]);

  return {
    plan, activeSessionId, planLoading, refreshing,
    proposal, clearProposal: () => setProposal(null),
    todaySummary, checkIn, reviewStatus, loadDashboard,
  };
}
