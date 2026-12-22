import { loggedSetCount, minutesToLastSet, planFitsSession } from '../resumeRules';

// 2026-12-22: Monday's workout, left open overnight and reopened Tuesday to add the sets
// forgotten at the gym. Started 16:39 on the 21st from a plan generated at 16:38.
const mondayStart = '2026-12-21T16:39:57.049Z';

describe('planFitsSession', () => {
  it('keeps the plan the workout was started from', () => {
    expect(planFitsSession('2026-12-21T16:38:38.000Z', mondayStart)).toBe(true);
  });

  it("refuses Tuesday's plan for Monday's workout — Tuesday's exercises are not Monday's cards", () => {
    expect(planFitsSession('2026-12-22T09:55:12.000Z', mondayStart)).toBe(false);
  });

  it('keeps the plan when either time is unknown, as before', () => {
    expect(planFitsSession(null, mondayStart)).toBe(true);
    expect(planFitsSession('2026-12-22T09:55:12.000Z', undefined)).toBe(true);
    expect(planFitsSession('not a date', mondayStart)).toBe(true);
  });
});

describe('an open workout found when starting a new one', () => {
  const monday = {
    startedAt: mondayStart,
    sets: [
      { isCompleted: true, loggedAt: '2026-12-21T16:40:00.560Z' },
      { isCompleted: true, loggedAt: '2026-12-21T17:28:04.634Z' },
      { isCompleted: false, loggedAt: '2026-12-21T17:30:00.000Z' },
    ],
  };

  it('counts the logged sets that "End & Start New" would have deleted', () => {
    expect(loggedSetCount(monday)).toBe(2);
    expect(loggedSetCount({ startedAt: mondayStart, sets: [] })).toBe(0);
    expect(loggedSetCount({ startedAt: mondayStart })).toBe(0);
  });

  it('times the workout to its last set, not to the next day', () => {
    expect(minutesToLastSet(monday)).toBe(50);
  });

  it('never reports zero or a negative duration', () => {
    expect(minutesToLastSet({ startedAt: mondayStart, sets: [] })).toBe(1);
    expect(minutesToLastSet({ startedAt: null, sets: monday.sets })).toBe(1);
  });
});
