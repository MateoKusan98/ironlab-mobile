import { parsePlanExercises } from '../start/parsePlanExercises';

describe('parsePlanExercises (text-plan fallback)', () => {
  it('reads sets, reps, load, RPE and the cue line under it', () => {
    const plan = [
      '**Back Squat** 4×3 @ 155kg RPE 8',
      '*Brace before you unrack*',
    ].join('\n');
    expect(parsePlanExercises(plan)).toEqual([
      { name: 'Back Squat', sets: 4, reps: 3, weight: 155, rpe: 8, cue: 'Brace before you unrack' },
    ]);
  });

  it('keeps an "@ work up" line as a no-load exercise instead of dropping it', () => {
    // Must match the server parser's NO_LOAD handling, or the movement vanishes from
    // the athlete's workout while the coach's plan still lists it.
    const [ex] = parsePlanExercises('**Leg Press** 3x12 @ work up');
    expect(ex).toMatchObject({ name: 'Leg Press', sets: 3, reps: 12, weight: 0 });
  });

  it('treats bodyweight as zero load', () => {
    expect(parsePlanExercises('**Pull-up** 3×8 @ bodyweight')[0].weight).toBe(0);
  });

  it('skips the coach header and lines with no load at all', () => {
    const plan = ['**COACH NOTES** 1×1', '**Plank** 3×60'].join('\n');
    expect(parsePlanExercises(plan)).toEqual([]);
  });
});
