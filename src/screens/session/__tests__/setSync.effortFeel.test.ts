import { writeSet } from '../setSync';
import { sessionService } from '../../../services/session.service';
import type { Exercise, LocalSet } from '../workoutState';

jest.mock('../../../services/session.service', () => ({
  sessionService: { addSet: jest.fn(async () => ({ id: 'row' })), updateSet: jest.fn(async () => ({ id: 'row' })) },
}));

const ex = { name: 'Back Squat', sets: [] } as unknown as Exercise;
const set = (p: Partial<LocalSet>): LocalSet => ({
  uid: 'u1', setNumber: 2, reps: '3', weight: '165', rpe: '4.5', targetRpe: 4.5, isCompleted: true, clientSetId: 'c1', ...p,
}) as LocalSet;

describe('a coarse light-set rating reaches the server as its label', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sends "planned" with the 165 × 3 back-down so the server derives the number', async () => {
    await writeSet('s1', ex, set({ effortFeel: 'planned' }));
    expect(jest.mocked(sessionService.addSet).mock.calls[0][1]).toMatchObject({ effortFeel: 'planned', targetRpe: 4.5 });
  });

  it('sends no label for a number typed or tapped precisely — the server then clears any old one', async () => {
    await writeSet('s1', ex, set({ id: 'row', rpe: '7' }));
    expect(jest.mocked(sessionService.updateSet).mock.calls[0][1]).not.toHaveProperty('effortFeel');
  });
});
