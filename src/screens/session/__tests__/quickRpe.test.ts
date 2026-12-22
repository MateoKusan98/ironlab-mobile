import { formatRpe, HARD_RPE_CHIPS, quickRpeOptions, ratingForFeel, usesCoarseRating } from '../quickRpe';

describe('one-tap RPE chips', () => {
  it('centres five half-point chips on the prescribed RPE', () => {
    expect(quickRpeOptions(8)).toEqual([7, 7.5, 8, 8.5, 9]);
  });

  it('slides the window instead of offering an RPE above 10 for a 9.5 target', () => {
    expect(quickRpeOptions(9.5)).toEqual([8, 8.5, 9, 9.5, 10]);
    expect(quickRpeOptions(10)).toEqual([8, 8.5, 9, 9.5, 10]);
  });

  it('gives a set added mid-workout (no target) whole points across the working range', () => {
    expect(quickRpeOptions(undefined)).toEqual([6, 7, 8, 9, 10]);
  });

  it('prints chips the way the RPE box shows them', () => {
    expect([8, 8.5].map(formatRpe)).toEqual(['8', '8.5']);
  });
});

// 2026-12-22, Mateo: "it's very hard to decide if it's RPE 4 or 5". Light sets are rated
// easy / as planned / hard; the number is derived, and the server re-derives it.
describe('coarse rating for light sets', () => {
  it('rates the 170 × 3 benchmark (target 5.5) and the 165 × 3 back-downs (4.5) coarsely', () => {
    expect(usesCoarseRating(5.5)).toBe(true);
    expect(usesCoarseRating(4.5)).toBe(true);
  });

  it('keeps number chips for heavy work, where the number is real (185 × 2 @ 7.5)', () => {
    expect(usesCoarseRating(7.5)).toBe(false);
    expect(usesCoarseRating(undefined)).toBe(false);
  });

  it('"as planned" is the target and "easy" one under — the same rule as the server', () => {
    expect(ratingForFeel('planned', 5.5)).toEqual({ rpe: '5.5', effortFeel: 'planned' });
    expect(ratingForFeel('easy', 4.5)).toEqual({ rpe: '3.5', effortFeel: 'easy' });
  });

  it('"hard" opens only the range an athlete can tell apart', () => {
    expect(HARD_RPE_CHIPS).toEqual([6, 7, 8, 9, 10]);
  });
});
