import { Alert } from 'react-native';
import type { TFunction } from 'i18next';
import { confirmEngineExit, engineExitMessage } from '../engineExit';

jest.mock('../../../../services/ai-coach.service', () => ({
  aiCoachService: { checkStrengthV2Exit: jest.fn() },
}));
// eslint-disable-next-line import/first -- after jest.mock
import { aiCoachService } from '../../../../services/ai-coach.service';

const check = aiCoachService.checkStrengthV2Exit as jest.Mock;
// The English copy, interpolated — what the athlete reads.
const t = ((_key: string, o?: { defaultValue?: string; count?: number }) =>
  (o?.defaultValue ?? _key).replace('{{count}}', String(o?.count ?? ''))) as unknown as TFunction;

describe('engine exit warning — settings say so before a save drops the block program (2026-12-22)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('names the five-day rule when four training days would be saved', () => {
    const msg = engineExitMessage({ leavesStrengthV2: true, reason: 'training_days', minTrainingDays: 5 }, t);
    expect(msg).toMatch(/needs 5 training days/);
    expect(msg).toMatch(/ends your current block/);
  });

  it('asks first, and cancelling stops the save', async () => {
    check.mockResolvedValue({ leavesStrengthV2: true, reason: 'focus', minTrainingDays: 5 });
    const alert = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.style === 'cancel')?.onPress?.();
    });
    await expect(confirmEngineExit({ trainingFocus: 'hypertrophy' }, t)).resolves.toBe(false);
    expect(alert).toHaveBeenCalledTimes(1);
  });

  it('"Save anyway" lets the save through', async () => {
    check.mockResolvedValue({ leavesStrengthV2: true, reason: 'focus', minTrainingDays: 5 });
    jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.style === 'destructive')?.onPress?.();
    });
    await expect(confirmEngineExit({ trainingFocus: 'hypertrophy' }, t)).resolves.toBe(true);
  });

  it('stays silent for an edit that keeps the athlete on the block program', async () => {
    check.mockResolvedValue({ leavesStrengthV2: false });
    const alert = jest.spyOn(Alert, 'alert');
    await expect(confirmEngineExit({ squatMax: 225 }, t)).resolves.toBe(true);
    expect(alert).not.toHaveBeenCalled();
  });

  it('never makes settings unsavable — a failed check lets the save through', async () => {
    check.mockRejectedValue(new Error('offline'));
    await expect(confirmEngineExit({ trainingDays: ['monday'] }, t)).resolves.toBe(true);
  });
});
