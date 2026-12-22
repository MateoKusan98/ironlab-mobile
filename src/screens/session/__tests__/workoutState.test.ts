import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SessionSet } from '../../../services/session.service';
import { toKg } from '../../../units/weight';
import {
  Exercise,
  WorkoutDraft,
  applySubstitution,
  buildFromPlan,
  clearDraft,
  endLift,
  hasSetsLeftOfLift,
  loadDraft,
  pruneOtherDrafts,
  reconcileDraft,
  restoreDraftOffline,
  saveDraft,
  shouldAskForAdjustment,
  unresolvedDeletions,
} from '../workoutState';

const reset = (AsyncStorage as unknown as { __reset: () => void }).__reset;

let n = 0;
const serverSet = (p: Partial<SessionSet> = {}): SessionSet => ({
  id: `srv-${++n}`,
  sessionId: 'sess',
  exerciseName: 'Back Squat',
  exerciseOrder: 0,
  setNumber: 1,
  targetReps: 5,
  targetWeight: 100,
  targetRpe: 7,
  repsCompleted: 5,
  weightUsed: 100,
  rpe: 7,
  isCompleted: true,
  isPR: false,
  techniqueNotes: null,
  techniqueRating: null,
  loggedAt: '2026-08-28T10:00:00.000Z',
  ...p,
});

const plan = [
  { name: 'Back Squat', sets: 3, reps: 5, weight: 100, rpe: 7, cue: 'brace' },
  { name: 'Bench Press', sets: 3, reps: 8, weight: 80 },
];

const draftOf = (exercises: Exercise[], removedSetIds: string[] = []): WorkoutDraft => ({
  version: 1,
  sessionId: 'sess',
  savedAt: Date.now(),
  exercises,
  removedSetIds,
});

beforeEach(() => reset());

describe('buildFromPlan', () => {
  it('tops each planned exercise up to its prescribed set count', () => {
    const built = buildFromPlan(plan, []);
    expect(built.map((e) => e.name)).toEqual(['Back Squat', 'Bench Press']);
    expect(built[0].sets).toHaveLength(3);
    expect(built[0].sets[0]).toMatchObject({ reps: '5', weight: '100', targetRpe: 7 });
    expect(built[0].cue).toBe('brace');
  });

  it('keeps logged sets and only fills the shortfall', () => {
    const built = buildFromPlan(plan, [serverSet({ weightUsed: 105 })]);
    expect(built[0].sets).toHaveLength(3);
    expect(built[0].sets[0]).toMatchObject({ weight: '105', isCompleted: true });
    expect(built[0].sets[1].id).toBeUndefined();
  });

  it('keeps exercises logged off-plan', () => {
    const built = buildFromPlan(plan, [serverSet({ exerciseName: 'Leg Press', exerciseOrder: 5 })]);
    expect(built.map((e) => e.name)).toContain('Leg Press');
  });

  it('reads the technique self-report back off the anchor set', () => {
    const built = buildFromPlan(plan, [
      serverSet({ techniqueNotes: 'knees caved on rep 4', techniqueRating: 3 }),
    ]);
    expect(built[0].exerciseNotes).toBe('knees caved on rep 4');
    expect(built[0].techniqueRating).toBe(3);
  });

  it('falls back to the logged sets when there is no plan', () => {
    const built = buildFromPlan(undefined, [serverSet({ exerciseName: 'Deadlift' })]);
    expect(built.map((e) => e.name)).toEqual(['Deadlift']);
  });
});

// 2026-12-22 prod: Monday's v2 day had Back Squat 1×3 @170 (benchmark) then 5×3 @165,
// and Bench 1×3 @115 then 5×3 @112.5. Resumed without a draft, both squat cards
// showed all six squat sets under the same server ids; removing the "extra" five
// from the benchmark card deleted the real back-off sets — ten sets lost.
describe('buildFromPlan — the same lift twice in one day', () => {
  const mondayPlan = [
    { name: 'Back Squat', sets: 1, reps: 3, weight: 170, rpe: 5.5 },
    { name: 'Back Squat', sets: 5, reps: 3, weight: 165, rpe: 4.5 },
    { name: 'Bench Press', sets: 1, reps: 3, weight: 115, rpe: 5.5 },
    { name: 'Bench Press', sets: 5, reps: 3, weight: 112.5, rpe: 4.5 },
  ];
  const mondaySets = (): SessionSet[] => [
    serverSet({ exerciseOrder: 0, setNumber: 1, weightUsed: 170 }),
    ...[1, 2, 3, 4, 5].map((setNumber) => serverSet({ exerciseOrder: 1, setNumber, weightUsed: 165 })),
    serverSet({ exerciseName: 'Bench Press', exerciseOrder: 2, setNumber: 1, weightUsed: 115 }),
    ...[1, 2, 3, 4, 5].map((setNumber) =>
      serverSet({ exerciseName: 'Bench Press', exerciseOrder: 3, setNumber, weightUsed: 112.5 })),
  ];

  it('keeps the 170 benchmark and the five 165 back-offs on their own cards', () => {
    const built = buildFromPlan(mondayPlan, mondaySets());
    expect(built.map((e) => e.sets.map((s) => s.weight))).toEqual([
      ['170'],
      ['165', '165', '165', '165', '165'],
      ['115'],
      ['112.5', '112.5', '112.5', '112.5', '112.5'],
    ]);
  });

  it('never shows one server set on two cards — a ✕ on one card cannot delete another card\'s set', () => {
    const ids = buildFromPlan(mondayPlan, mondaySets()).flatMap((e) => e.sets.map((s) => s.id));
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
  });

  it('tops the back-off card up when only the benchmark was logged', () => {
    const built = buildFromPlan(mondayPlan, [serverSet({ exerciseOrder: 0, weightUsed: 170 })]);
    expect(built[0].sets.map((s) => [s.weight, s.isCompleted])).toEqual([['170', true]]);
    expect(built[1].sets).toHaveLength(5);
    expect(built[1].sets.every((s) => !s.id && s.weight === '165')).toBe(true);
  });

  it('still finds a lift whose position shifted because an exercise was removed before it', () => {
    const built = buildFromPlan(plan, [serverSet({ exerciseName: 'Bench Press', exerciseOrder: 0, weightUsed: 80 })]);
    expect(built[0].sets.every((s) => !s.id)).toBe(true);
    expect(built[1].sets[0]).toMatchObject({ weight: '80', isCompleted: true });
  });

  it('keeps the two cards apart with no plan to go by', () => {
    const built = buildFromPlan(undefined, mondaySets());
    expect(built.map((e) => [e.name, e.sets.length])).toEqual([
      ['Back Squat', 1], ['Back Squat', 5], ['Bench Press', 1], ['Bench Press', 5],
    ]);
  });

  it('re-attaches a back-off set the draft never saw to the back-off card', () => {
    const exercises = buildFromPlan(mondayPlan, [serverSet({ exerciseOrder: 0, weightUsed: 170 })]);
    const draft = draftOf(exercises);
    const lateBackOff = serverSet({ exerciseOrder: 1, setNumber: 1, weightUsed: 165 });
    const result = reconcileDraft(draft, [...exercises[0].sets.map((s) => serverSet({ id: s.id, exerciseOrder: 0, weightUsed: 170 })), lateBackOff]);
    expect(result[0].sets.map((s) => s.id)).not.toContain(lateBackOff.id);
    expect(result[1].sets.map((s) => s.id)).toContain(lateBackOff.id);
  });
});

describe('reconcileDraft', () => {
  it('keeps an exercise the athlete removed from the plan', () => {
    const draft = draftOf(buildFromPlan(plan, []).filter((e) => e.name !== 'Bench Press'));
    expect(reconcileDraft(draft, []).map((e) => e.name)).toEqual(['Back Squat']);
  });

  it('keeps an exercise the athlete added but never logged', () => {
    const exercises = buildFromPlan(plan, []);
    exercises.push({
      name: 'Face Pull',
      order: 2,
      isExpanded: true,
      sets: [{ uid: 'x', setNumber: 1, reps: '', weight: '', rpe: '', isCompleted: false }],
    });
    expect(reconcileDraft(draftOf(exercises), []).map((e) => e.name)).toContain('Face Pull');
  });

  it('keeps a substituted name rather than reverting to the plan', () => {
    const exercises = buildFromPlan(plan, []);
    exercises[0] = { ...exercises[0], name: 'Hack Squat' };
    expect(reconcileDraft(draftOf(exercises), []).map((e) => e.name)).toEqual([
      'Hack Squat',
      'Bench Press',
    ]);
  });

  it('keeps typed-but-unticked input and the technique self-report', () => {
    const exercises = buildFromPlan(plan, []);
    exercises[0] = {
      ...exercises[0],
      techniqueRating: 4,
      exerciseNotes: 'felt sharp',
      sets: exercises[0].sets.map((s, i) => (i === 0 ? { ...s, reps: '6', weight: '110' } : s)),
    };
    const [squat] = reconcileDraft(draftOf(exercises), []);
    expect(squat).toMatchObject({ techniqueRating: 4, exerciseNotes: 'felt sharp' });
    expect(squat.sets[0]).toMatchObject({ reps: '6', weight: '110' });
  });

  it('lets the server win on a set it has saved', () => {
    const saved = serverSet({ weightUsed: 102.5, repsCompleted: 4, rpe: 9 });
    const exercises = buildFromPlan(plan, [saved]);
    // Stale local copy of the same row — the server's numbers are the real ones.
    exercises[0].sets[0] = { ...exercises[0].sets[0], weight: '95', reps: '5', rpe: '7' };
    const [squat] = reconcileDraft(draftOf(exercises), [saved]);
    expect(squat.sets[0]).toMatchObject({ weight: '102.5', reps: '4', rpe: '9', isCompleted: true });
  });

  it('demotes a set to unsaved when the server no longer has it', () => {
    const saved = serverSet();
    const exercises = buildFromPlan(plan, [saved]);
    const [squat] = reconcileDraft(draftOf(exercises), []);
    expect(squat.sets[0].id).toBeUndefined();
    expect(squat.sets[0].isCompleted).toBe(false);
    expect(squat.sets[0].weight).toBe('100');
  });

  it('re-attaches a logged set the draft never saw', () => {
    const exercises = buildFromPlan(plan, []);
    const stray = serverSet({ exerciseName: 'Bench Press', weightUsed: 82.5 });
    const [, bench] = reconcileDraft(draftOf(exercises), [stray]);
    expect(bench.sets.filter((s) => s.id === stray.id)).toHaveLength(1);
  });

  it('adds an exercise for a logged set whose exercise is gone from the draft', () => {
    const exercises = buildFromPlan(plan, []).filter((e) => e.name !== 'Bench Press');
    const stray = serverSet({ exerciseName: 'Bench Press' });
    expect(reconcileDraft(draftOf(exercises), [stray]).map((e) => e.name)).toEqual([
      'Back Squat',
      'Bench Press',
    ]);
  });

  it('does not resurrect a set the athlete deleted when the delete failed', () => {
    const deleted = serverSet();
    const exercises = buildFromPlan(plan, []);
    const result = reconcileDraft(draftOf(exercises, [deleted.id]), [deleted]);
    expect(result[0].sets.some((s) => s.id === deleted.id)).toBe(false);
  });

  it('renumbers sets contiguously', () => {
    const exercises = buildFromPlan(plan, []);
    exercises[0].sets = exercises[0].sets.slice(1);
    const [squat] = reconcileDraft(draftOf(exercises), []);
    expect(squat.sets.map((s) => s.setNumber)).toEqual([1, 2]);
  });

  it('gives every restored set a distinct uid', () => {
    const exercises = buildFromPlan(plan, []);
    const uids = reconcileDraft(draftOf(exercises), []).flatMap((e) => e.sets.map((s) => s.uid));
    expect(new Set(uids).size).toBe(uids.length);
  });
});

describe('unresolvedDeletions', () => {
  it('reports deletions the server still holds so they can be retried', () => {
    const stillThere = serverSet();
    const gone = serverSet();
    const draft = draftOf([], [stillThere.id, gone.id]);
    expect(unresolvedDeletions(draft, [stillThere])).toEqual([stillThere.id]);
  });
});

describe('persistence', () => {
  it('round-trips a draft', async () => {
    const exercises = buildFromPlan(plan, []);
    await saveDraft('sess', exercises, ['dead-1']);
    const loaded = await loadDraft('sess');
    expect(loaded?.exercises.map((e) => e.name)).toEqual(['Back Squat', 'Bench Press']);
    expect(loaded?.removedSetIds).toEqual(['dead-1']);
  });

  it('does not persist server-derived fields', async () => {
    const exercises = buildFromPlan(plan, [serverSet({ prs: [] })]);
    exercises[0].sets[0] = { ...exercises[0].sets[0], isSaving: true };
    await saveDraft('sess', exercises, []);
    const raw = (await AsyncStorage.getItem('activeWorkout:draft:v1:sess')) ?? '';
    expect(raw).not.toContain('isSaving');
    expect(raw).not.toContain('"prs"');
  });

  it('returns null for a missing or unreadable draft', async () => {
    expect(await loadDraft('nope')).toBeNull();
    await AsyncStorage.setItem('activeWorkout:draft:v1:sess', 'not json');
    expect(await loadDraft('sess')).toBeNull();
  });

  it('ignores a draft written by an older version', async () => {
    await AsyncStorage.setItem(
      'activeWorkout:draft:v1:sess',
      JSON.stringify({ version: 0, exercises: [] }),
    );
    expect(await loadDraft('sess')).toBeNull();
  });

  it('clears one draft', async () => {
    await saveDraft('sess', [], []);
    await clearDraft('sess');
    expect(await loadDraft('sess')).toBeNull();
  });

  it('prunes drafts of other sessions but keeps this one', async () => {
    await saveDraft('sess', [], []);
    await saveDraft('older', [], []);
    await AsyncStorage.setItem('hasSeenRPEGuide', '1');
    await pruneOtherDrafts('sess');
    expect(await loadDraft('sess')).not.toBeNull();
    expect(await loadDraft('older')).toBeNull();
    expect(await AsyncStorage.getItem('hasSeenRPEGuide')).toBe('1');
  });
});

// ─── The 2026-09-07 reps-short miss ─────────────────────────────────────────
//
// This filter exists only to keep an ordinary set from costing a request; the backend
// owns the decision. So it must be the UNION of the backend's gates. It was not: the
// athlete logged 172.5kg×6 @RPE 9 against a prescribed 8 @RPE 8.5 — three identical sets,
// because half a point over sat inside the RPE gate and the app never asked. The two
// missing reps, which priced his squat that day at 212.7kg against the 230kg the load
// came from, were never sent anywhere.
describe('shouldAskForAdjustment', () => {
  const set = (p: Partial<Parameters<typeof shouldAskForAdjustment>[0]>) =>
    shouldAskForAdjustment({ rpe: '8', reps: '8', targetRpe: 8, targetReps: 8, ...p });

  it('asks for the 172.5×6 @9 against a prescribed 8 @8.5 that shipped silently', () => {
    expect(set({ rpe: '9', reps: '6', targetRpe: 8.5, targetReps: 8 })).toBe(true);
  });

  it('still asks on a full point of RPE overshoot at the prescribed reps', () => {
    expect(set({ rpe: '9', reps: '8', targetRpe: 8 })).toBe(true);
  });

  it('stays quiet for one rep short — a miscount, not a load', () => {
    expect(set({ rpe: '8', reps: '7', targetRpe: 8, targetReps: 8 })).toBe(false);
  });

  it('stays quiet when the athlete stopped early but rated the set EASY', () => {
    expect(set({ rpe: '6', reps: '5', targetRpe: 8, targetReps: 8 })).toBe(false);
  });

  it('stays quiet on an ordinary set that met its prescription', () => {
    expect(set({ rpe: '8', reps: '8', targetRpe: 8, targetReps: 8 })).toBe(false);
  });

  it('says nothing about a set that carried no prescription', () => {
    expect(shouldAskForAdjustment({ rpe: '10', reps: '2', targetRpe: undefined, targetReps: undefined })).toBe(false);
    expect(set({ rpe: '9', reps: '4', targetRpe: 8.5, targetReps: undefined })).toBe(false);
  });

  it('ignores an unrated or unparseable set rather than guessing', () => {
    expect(set({ rpe: '', reps: '4' })).toBe(false);
    expect(set({ rpe: 'x', reps: '4' })).toBe(false);
    expect(set({ rpe: '8', reps: '', targetRpe: 8, targetReps: 8 })).toBe(false);
  });
});

describe('applySubstitution — a swap gets its own numbers (2026-10-06)', () => {
  // Good Morning 3×6 @ 120 RPE 7, the first set already logged.
  const goodMorning = (): Exercise => ({
    name: 'Good Morning',
    order: 4,
    isExpanded: true,
    cue: 'Hips back, soft knees',
    barLoaded: true,
    sets: [
      { uid: 'a', id: 'srv-1', setNumber: 1, reps: '6', weight: '120', rpe: '7', targetReps: 6, targetWeight: 120, targetRpe: 7, isCompleted: true },
      { uid: 'b', setNumber: 2, reps: '6', weight: '120', rpe: '', targetReps: 6, targetWeight: 120, targetRpe: 7, isCompleted: false },
      { uid: 'c', setNumber: 3, reps: '6', weight: '120', rpe: '', targetReps: 6, targetWeight: 120, targetRpe: 7, isCompleted: false },
    ],
  });

  it('does not carry Good Morning\'s 120×6 onto Leg Press', () => {
    const ex = applySubstitution(goodMorning(), 'Leg Press', { name: 'Leg Press', reps: 10, rpe: 7, weight: 180, source: 'own-e1rm' });
    expect(ex.sets[1]).toMatchObject({ reps: '10', weight: '180', targetReps: 10, targetWeight: 180, targetRpe: 7 });
    expect(ex.substitutedFor).toBe('Good Morning');
    // The cue and the plate drawing described the old movement.
    expect(ex.cue).toBeUndefined();
    expect(ex.barLoaded).toBeUndefined();
  });

  it('leaves a set already logged exactly as it was', () => {
    const ex = applySubstitution(goodMorning(), 'Leg Press', { name: 'Leg Press', reps: 10, rpe: 7, weight: 180, source: 'own-e1rm' });
    expect(ex.sets[0]).toEqual(goodMorning().sets[0]);
  });

  it('shows NO weight while pricing is in flight, or for a movement never done', () => {
    const pending = applySubstitution(goodMorning(), 'Hack Squat', null);
    expect(pending.sets[1]).toMatchObject({ weight: '', targetWeight: undefined, targetReps: 6 });
    const unknown = applySubstitution(goodMorning(), 'Hack Squat', { name: 'Hack Squat', reps: 6, rpe: 7, weight: null, source: 'first-exposure' });
    expect(unknown.sets[2]).toMatchObject({ weight: '', targetWeight: undefined });
  });

  it('remembers the PRESCRIBED movement across a second swap, and forgets it on a swap back', () => {
    const twice = applySubstitution(applySubstitution(goodMorning(), 'Leg Press', null), 'Hack Squat', null);
    expect(twice.substitutedFor).toBe('Good Morning');
    const back = applySubstitution(twice, 'Good Morning', null);
    expect(back.substitutedFor).toBeUndefined();
  });
});

describe('offline set queue on resume (2026-10-07)', () => {
  const tickedLocally = (exercises: Exercise[], over: Partial<Exercise['sets'][number]>) => {
    exercises[0].sets[0] = { ...exercises[0].sets[0], isCompleted: true, clientSetId: 'c-1', ...over };
    return exercises;
  };

  it('adopts the row a save made when its response was lost, instead of showing the set twice', () => {
    const landed = serverSet({ clientSetId: 'c-1' });
    const exercises = tickedLocally(buildFromPlan(plan, []), {});
    const [squat] = reconcileDraft(draftOf(exercises), [landed]);
    expect(squat.sets.filter((s) => s.isCompleted)).toHaveLength(1);
    expect(squat.sets[0].id).toBe(landed.id);
  });

  it('queues a set that was ticked but never confirmed (app closed mid-save)', () => {
    const exercises = tickedLocally(buildFromPlan(plan, []), {});
    const [squat] = reconcileDraft(draftOf(exercises), []);
    expect(squat.sets[0]).toMatchObject({ isCompleted: true, unsynced: true });
  });

  it('keeps a queued edit over the server copy it has not reached yet', () => {
    const saved = serverSet({ repsCompleted: 5 });
    const exercises = buildFromPlan(plan, [saved]);
    exercises[0].sets[0] = { ...exercises[0].sets[0], isCompleted: false, unsynced: true };
    const [squat] = reconcileDraft(draftOf(exercises), [saved]);
    expect(squat.sets[0]).toMatchObject({ id: saved.id, isCompleted: false, unsynced: true });
  });

  it('does not resurrect a set deleted while its save was still queued', () => {
    const landed = serverSet({ clientSetId: 'c-gone' });
    const result = reconcileDraft(draftOf(buildFromPlan(plan, []), ['c-gone']), [landed]);
    expect(result.flatMap((e) => e.sets).some((s) => s.id === landed.id)).toBe(false);
    expect(unresolvedDeletions(draftOf([], ['c-gone']), [landed])).toEqual([landed.id]);
  });

  it('reopening the workout with no signal keeps every logged set ticked', () => {
    // reconcileDraft against an empty list used to read this as "the server lost them all".
    const saved = serverSet();
    const exercises = buildFromPlan(plan, [saved]);
    const [squat] = restoreDraftOffline(draftOf(exercises));
    expect(squat.sets[0]).toMatchObject({ id: saved.id, isCompleted: true, weight: '100' });
    expect(squat.sets[0].unsynced).toBeFalsy();
  });

  it('with no signal, still queues what was ticked but never confirmed', () => {
    const exercises = tickedLocally(buildFromPlan(plan, []), {});
    const [squat] = restoreDraftOffline(draftOf(exercises));
    expect(squat.sets[0]).toMatchObject({ isCompleted: true, unsynced: true, clientSetId: 'c-1' });
  });

  it('persists the queue with the draft', async () => {
    const exercises = tickedLocally(buildFromPlan(plan, []), { unsynced: true, performedAt: '2026-10-07T17:40:00Z' });
    await saveDraft('sess', exercises, []);
    const draft = await loadDraft('sess');
    expect(draft!.exercises[0].sets[0]).toMatchObject({ unsynced: true, clientSetId: 'c-1', performedAt: '2026-10-07T17:40:00Z' });
  });
});

describe('a pound lifter meets the prescription they were shown (2026-10-07)', () => {
  // The engine judges a set by weightUsed < targetWeight (earned-step, variation-anchor
  // evidence, comp-lift residual). 102.5kg shown as 225lb logs as 102.06kg — recording
  // the unrounded 102.5 would mark every such set "not met" and he would never earn a step.
  it('records the delivered 225lb as the prescription, so loading exactly that meets it', () => {
    const [squat] = buildFromPlan([{ name: 'Back Squat', sets: 1, reps: 5, weight: 102.5, rpe: 8 }], [], 'lb');
    const set = squat.sets[0];
    expect(set.weight).toBe('225');
    const loggedKg = toKg(parseFloat(set.weight), 'lb');
    expect(loggedKg).toBeGreaterThanOrEqual(set.targetWeight!);
  });

  it('leaves a kg lifter\'s prescription exactly as the engine computed it', () => {
    const [squat] = buildFromPlan([{ name: 'Back Squat', sets: 1, reps: 5, weight: 102.5, rpe: 8 }], []);
    expect(squat.sets[0]).toMatchObject({ weight: '102.5', targetWeight: 102.5 });
  });
});

describe('a ceiling ends the whole lift, not one card of it (2026-12-14)', () => {
  // Monday's squat: the benchmark is its own card (one set), the working sets the next.
  const card = (name: string, order: number, done: boolean[], saved = done): Exercise => ({
    name,
    order,
    isExpanded: true,
    sets: done.map((isCompleted, k) => ({
      uid: `${name}-${order}-${k}`,
      setNumber: k + 1,
      reps: '3',
      weight: order === 0 ? '185' : '172.5',
      rpe: isCompleted ? '8' : '',
      isCompleted,
      ...(saved[k] ? { id: `srv-${name}-${order}-${k}` } : {}),
    })),
  });
  const monday = (): Exercise[] => [
    card('Back Squat', 0, [true]),
    card('Back Squat', 1, [false, false, false, false]),
    card('Bench Press', 2, [false, false, false]),
  ];

  it('drops the 172.5 back-downs when the 185 benchmark passes its ceiling', () => {
    const after = endLift(monday(), 0);
    expect(after[0].sets).toHaveLength(1);
    expect(after[1].sets).toHaveLength(0);
  });

  it('leaves other lifts alone', () => {
    expect(endLift(monday(), 0)[2].sets).toHaveLength(3);
  });

  it('keeps sets already done or already on the server, renumbered', () => {
    const ex = monday();
    ex[1] = card('Back Squat', 1, [true, false, false], [true, true, false]);
    const sets = endLift(ex, 1)[1].sets;
    expect(sets.map((s) => s.setNumber)).toEqual([1, 2]);
    expect(sets.map((s) => s.isCompleted)).toEqual([true, false]);
  });

  it('matches the lift by the server\'s name key, not exact spelling', () => {
    const ex = monday();
    ex[1] = { ...ex[1], name: 'back  squat ' };
    expect(endLift(ex, 0)[1].sets).toHaveLength(0);
  });

  it('sees sets left on the next card after a finished benchmark card', () => {
    expect(hasSetsLeftOfLift(monday(), 'Back Squat')).toBe(true);
    const finished = monday().map((ex) => ex.name === 'Back Squat'
      ? { ...ex, sets: ex.sets.map((s) => ({ ...s, isCompleted: true })) }
      : ex);
    expect(hasSetsLeftOfLift(finished, 'Back Squat')).toBe(false);
  });
});
