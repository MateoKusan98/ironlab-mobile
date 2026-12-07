import React from 'react';
import { render } from '@testing-library/react-native';
// The shared setup stubs react-i18next to echo keys; this card is read for its English
// copy (weekday, plural "repeats"), so it runs the real i18n stack.
jest.unmock('react-i18next'); // must run before the imports below
/* eslint-disable import/first */
import '../../../../i18n';
import { BlockSessionCard, shortDate } from '../BlockSessionCard';
import { StrengthBlockSession } from '../../../../services/ai-coach.service';
/* eslint-enable import/first */

// Friday of week 2 in Mateo's first v2 block: heavy squat with a back-down, light bench.
const FRIDAY: StrengthBlockSession = {
  date: '2026-12-25', week: 2, label: 'Heavy squat + light bench', past: false, lightWeek: false, held: ['bench'],
  lifts: [
    { lift: 'squat', dayClass: 'H', benchmark: null, rows: [
      { sets: 4, reps: 2, weight: 197.5, rpe: 6.5, rpeCeiling: 7, pct: 0.85 },
      { sets: 2, reps: 3, weight: 185, rpe: 5.5, rpeCeiling: 7, pct: 0.8 },
    ] },
    { lift: 'bench', dayClass: 'L', benchmark: { sets: 1, reps: 3, weight: 120, rpe: 5.5, rpeCeiling: 7, pct: 0.8 }, rows: [
      { sets: 4, reps: 5, weight: 100, rpe: 4, rpeCeiling: 7, pct: 0.675 },
    ] },
  ],
  variation: null,
  accessories: [{ name: 'Back Extension', sets: 3, reps: 12, rpe: 7 }, { name: 'Dumbbell Row', sets: 3, reps: 10, rpe: 7 }],
};

describe('BlockSessionCard', () => {
  it('dates a session by its calendar date, whatever the phone\'s time zone', () => {
    expect(shortDate('2026-12-25', ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])).toBe('Fri 25');
  });

  it('shows every row with its kilos and ceiling, the benchmark, the accessories and why a lift is held', async () => {
    const r = await render(<BlockSessionCard session={FRIDAY} isNext />);
    expect(r.getByText(/4×2 @ 197.5 kg/)).toBeTruthy();
    expect(r.getByText(/2×3 @ 185 kg/)).toBeTruthy();
    expect(r.getByText(/Benchmark · 1×3 @ 120 kg/)).toBeTruthy();
    expect(r.getAllByText(/ceiling RPE 7/).length).toBe(3);
    expect(r.getByText('Back Extension 3×12 · Dumbbell Row 3×10')).toBeTruthy();
    expect(r.getByText(/Bench repeats last week's loads/)).toBeTruthy();
    expect(r.getByText('NEXT')).toBeTruthy();
  });
});
