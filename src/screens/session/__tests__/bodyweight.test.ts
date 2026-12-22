import { useState } from 'react';
import { Alert } from 'react-native';
import { renderHook, act } from '@testing-library/react-native';
import { asBodyweight, hasNoLoad, isBodyweight, needsWeightConfirm } from '../bodyweight';
import { buildFromPlan, Exercise, LocalSet } from '../workoutState';
import { useSetEditing } from '../hooks/useSetEditing';

/**
 * 2026-12-22 prod: every 0 kg set in the log was a "work up and log it" accessory —
 * Leg Curl, Triceps Pushdown, Seated Cable Row — whose row the app had prefilled with
 * "0" and the athlete ticked as-is. The next session could never be priced from it.
 */

jest.mock('../../../services/session.service', () => ({ sessionService: { deleteSet: jest.fn() } }));
jest.mock('../../../haptics/haptics', () => ({ setDone: jest.fn(), prEarned: jest.fn(), lightTap: jest.fn() }));

const row = (over: Partial<LocalSet> = {}): LocalSet => ({ uid: 'a', setNumber: 1, reps: '12', weight: '', rpe: '', isCompleted: false, ...over });
const exercise = (name: string, set: LocalSet, over: Partial<Exercise> = {}): Exercise => ({ name, order: 0, isExpanded: true, sets: [set], ...over });

describe('bodyweight rules', () => {
  it('knows a pull-up and an ab wheel are bodyweight, a leg curl is not', () => {
    expect(isBodyweight({ name: 'Weighted Pull-Up' })).toBe(true);
    expect(isBodyweight({ name: 'Ab Wheel Rollout' })).toBe(true);
    expect(isBodyweight({ name: 'Leg Curl' })).toBe(false);
    expect(isBodyweight({ name: 'Back Extension', bodyweight: true })).toBe(true);
  });

  it('reads blank, 0 and 0.0 as no load', () => {
    expect(['', ' ', '0', '0.0'].every(hasNoLoad)).toBe(true);
    expect(hasNoLoad('2.5')).toBe(false);
  });

  it('asks about 0 kg on a Leg Curl, never on a pull-up', () => {
    expect(needsWeightConfirm({ name: 'Leg Curl' }, { weight: '0' })).toBe(true);
    expect(needsWeightConfirm({ name: 'Leg Curl' }, { weight: '45' })).toBe(false);
    expect(needsWeightConfirm({ name: 'Pull-Up' }, { weight: '' })).toBe(false);
  });

  it('logs a bodyweight set as 0 added load, and keeps a belt load', () => {
    expect(asBodyweight({ weight: '' }).weight).toBe('0');
    expect(asBodyweight({ weight: '20' }).weight).toBe('20');
  });
});

describe('plan prefill', () => {
  it('leaves a no-load prescription EMPTY rather than "0" (the Leg Curl ticked at 0 kg)', () => {
    const [legCurl] = buildFromPlan([{ name: 'Leg Curl', sets: 3, reps: 12, weight: 0, rpe: 8 }], []);
    expect(legCurl.sets.map((s) => s.weight)).toEqual(['', '', '']);
  });
});

describe('ticking a set with no weight', () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  beforeEach(() => alert.mockClear());

  async function mount(initial: Exercise) {
    const pushSet = jest.fn(async () => ({ status: 'saved' as const, prs: [] }));
    const hook = await renderHook(() => {
      const [exercises, setExercises] = useState([initial]);
      const editing = useSetEditing({
        exercises, setExercises, removedSetIdsRef: { current: new Set() }, markActivity: jest.fn(),
        startRest: jest.fn(), stopRest: jest.fn(), maybeSuggestAdjustment: jest.fn(async () => {}),
        exName: (n) => n, pushSet, flushPending: jest.fn(async () => true), unsyncedCount: 0, unit: 'kg',
      });
      return { exercises, editing };
    });
    return { hook, pushSet };
  }

  it('warns before saving a Leg Curl at 0 kg, and saves nothing until answered', async () => {
    const { hook, pushSet } = await mount(exercise('Leg Curl', row({ weight: '0' })));
    await act(async () => { await hook.result.current.editing.completeSet(0, 0); });

    expect(alert).toHaveBeenCalledWith('No weight on Leg Curl', expect.any(String), expect.any(Array));
    expect(pushSet).not.toHaveBeenCalled();
    expect(hook.result.current.exercises[0].sets[0].isCompleted).toBe(false);
  });

  it('"Bodyweight" saves it as 0 added load and stops asking for that movement', async () => {
    const { hook, pushSet } = await mount(exercise('Back Extension', row()));
    await act(async () => { await hook.result.current.editing.completeSet(0, 0); });
    const buttons = alert.mock.calls[0][2] as { text: string; onPress?: () => void }[];
    await act(async () => { buttons.find((b) => b.text === 'Bodyweight')!.onPress!(); });

    expect(pushSet).toHaveBeenCalledWith(expect.objectContaining({ set: expect.objectContaining({ weight: '0', isCompleted: true }) }));
    expect(hook.result.current.exercises[0].bodyweight).toBe(true);
  });

  it('saves a pull-up with an empty weight as bodyweight, without asking', async () => {
    const { hook, pushSet } = await mount(exercise('Pull-Up', row()));
    await act(async () => { await hook.result.current.editing.completeSet(0, 0); });

    expect(alert).not.toHaveBeenCalled();
    expect(pushSet).toHaveBeenCalledWith(expect.objectContaining({ set: expect.objectContaining({ weight: '0' }) }));
  });
});
