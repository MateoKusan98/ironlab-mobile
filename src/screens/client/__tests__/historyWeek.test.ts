import type { WorkoutSession } from '../../../services/session.service';
import { plannedDayIndices, sessionsByDay, weekRange, weekTotals } from '../history/historyWeek';

// Wednesday 2026-12-09, local time.
const WED = new Date(2026, 11, 9, 15, 0);

function session(id: string, completedAt: Date, sets: Partial<WorkoutSession['sets'][number]>[] = []): WorkoutSession {
  return {
    id,
    startedAt: completedAt.toISOString(),
    completedAt: completedAt.toISOString(),
    sets: sets.map((s, i) => ({ id: `${id}-${i}`, exerciseName: 'Squat', isCompleted: true, isPR: false, loggedAt: completedAt.toISOString(), ...s })),
  } as WorkoutSession;
}

describe('weekRange', () => {
  it('anchors the week on Monday, not on the Sunday-first getDay()', () => {
    const { start, end } = weekRange(0, WED);
    expect(start).toEqual(new Date(2026, 11, 7, 0, 0, 0, 0));
    expect(end).toEqual(new Date(2026, 11, 13, 23, 59, 59, 999));
  });

  it('treats a Sunday as the END of its week, not the start of the next', () => {
    const { start } = weekRange(0, new Date(2026, 11, 13, 20, 0));
    expect(start).toEqual(new Date(2026, 11, 7, 0, 0, 0, 0));
  });

  it('steps back whole weeks', () => {
    expect(weekRange(-1, WED).start).toEqual(new Date(2026, 10, 30, 0, 0, 0, 0));
  });
});

describe('sessionsByDay', () => {
  it('files a Sunday session under index 6 and a Monday one under 0', () => {
    const { start, end } = weekRange(0, WED);
    const byDay = sessionsByDay(
      [session('mon', new Date(2026, 11, 7, 7)), session('sun', new Date(2026, 11, 13, 22))],
      start, end,
    );
    expect(byDay.get(0)?.map((s) => s.id)).toEqual(['mon']);
    expect(byDay.get(6)?.map((s) => s.id)).toEqual(['sun']);
  });

  it('drops sessions outside the week', () => {
    const { start, end } = weekRange(0, WED);
    expect(sessionsByDay([session('prev-sun', new Date(2026, 11, 6, 22))], start, end).size).toBe(0);
  });
});

describe('weekTotals', () => {
  it('counts PR DAYS, not PR sets', () => {
    const { start, end } = weekRange(0, WED);
    const byDay = sessionsByDay([
      session('a', new Date(2026, 11, 8, 9), [{ isPR: true }, { isPR: true }]),
      session('b', new Date(2026, 11, 8, 18), [{ isPR: true }]),
      session('c', new Date(2026, 11, 9, 9), [{}]),
    ], start, end);
    expect(weekTotals(byDay).prDays).toBe(1);
  });

  it('sums volume and sets from completed sets only', () => {
    const { start, end } = weekRange(0, WED);
    const byDay = sessionsByDay([
      session('a', new Date(2026, 11, 8), [
        { weightUsed: 100, repsCompleted: 5 },
        { weightUsed: 100, repsCompleted: 5, isCompleted: false },
      ]),
    ], start, end);
    expect(weekTotals(byDay)).toMatchObject({ sessions: 1, sets: 1, volume: 500 });
  });
});

describe('plannedDayIndices', () => {
  it('maps profile day names Monday-first and ignores junk', () => {
    expect([...plannedDayIndices(['Monday', 'sunday', 'Funday'])]).toEqual([0, 6]);
  });
});
