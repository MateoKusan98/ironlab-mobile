import { api } from '../api';

/**
 * Coached athletes: daily check-in and whether the next session is waiting on review.
 */

/**
 * Whether the athlete's next session is waiting on their coach.
 *
 * `none` means no coach review is in play — every uncoached athlete — and the app must
 * behave exactly as it did before review existed. Anything else means the athlete does
 * NOT generate their own session: the coach's approved one is the session.
 */
export interface ReviewStatus {
  /**
   * Whether this athlete has a coach at all. The ONLY correct test for "are their
   * sessions coach-reviewed" — `state` stays 'none' until a first review exists, so it
   * reads a newly-coached athlete as uncoached, and reads every coach's own account as
   * one too.
   */
  hasCoach: boolean;
  state: 'none' | 'awaiting_review' | 'released';
  /** When an unreviewed session ships anyway. Shown to the athlete as a promise. */
  autoApproveAt: string | null;
  coachNote: string | null;
  targetDate: string | null;
}

/**
 * What the athlete sends their coach each day, and what comes back.
 *
 * Bodyweight is write-only here on purpose: it is stored in the weight log, not on the
 * check-in, so it goes UP with the submit and comes back DOWN through the nutrition
 * screens that own it. A `bodyweight` on the response would be a second copy waiting
 * to disagree with the first.
 */
export interface CheckInPayload {
  sleepHours?: number;
  sleepQuality?: number;
  energyLevel?: number;
  mood?: string;
  sorenessLevel?: number;
  sorenessAreas?: string[];
  stressLevel?: number;
  note?: string;
  bodyweight?: number;
}

export interface CheckInMeal {
  id: string;
  mealName: string | null;
  mealType: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
}

export interface CheckInView {
  date: string;
  submitted: boolean;
  submittedAt: string | null;
  sleepHours: number | null;
  sleepQuality: number | null;
  energyLevel: number | null;
  mood: string | null;
  sorenessLevel: number | null;
  sorenessAreas: string[] | null;
  stressLevel: number | null;
  note: string | null;
  meals: CheckInMeal[];
  /** Null — not zeroes — when nothing has been logged for the day yet. */
  totals: { calories: number; protein: number; carbs: number; fat: number } | null;
}

export const checkInApi = {
  /** Whether the next session is with the coach, released, or not under review. */
  getReviewStatus: async (): Promise<ReviewStatus> => {
    const { data } = await api.get<{ data: ReviewStatus }>('/ai-coach/review-status');
    return data.data;
  },

  /** Today's check-in, submitted or not, with today's meals read live from the food log. */
  getCheckIn: async (): Promise<CheckInView> => {
    const { data } = await api.get<{ data: CheckInView }>('/ai-coach/check-in');
    return data.data;
  },

  /**
   * Files (or revises) today's check-in and returns the day as it now stands.
   *
   * Safe to retry: the server keys one check-in per athlete per local day, so a
   * double-tap revises rather than filing a second day.
   */
  submitCheckIn: async (payload: CheckInPayload): Promise<CheckInView> => {
    const { data } = await api.post<{ data: CheckInView }>('/ai-coach/check-in', payload);
    return data.data;
  },
};
