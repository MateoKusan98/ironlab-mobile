import { shouldRegeneratePlan } from '../planFreshness';

const now = new Date();
const earlierToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 5).toISOString();
const yesterdayEvening = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 20, 0).toISOString();

describe('shouldRegeneratePlan', () => {
  it('keeps today\'s plan instead of spending a second generation on it', () => {
    expect(shouldRegeneratePlan({ generatedAt: earlierToday, coached: false, flags: {} })).toBe(false);
  });

  it('regenerates when the stored plan is from yesterday', () => {
    expect(shouldRegeneratePlan({ generatedAt: yesterdayEvening, coached: false, flags: undefined })).toBe(true);
  });

  it('regenerates when there is no plan at all', () => {
    expect(shouldRegeneratePlan({ generatedAt: null, coached: false, flags: undefined })).toBe(true);
  });

  it.each(['makeUp', 'skipNext', 'trainAhead'] as const)(
    'replaces today\'s plan when %s points at another slot (no re-serving the session just finished)',
    (flag) => {
      expect(shouldRegeneratePlan({ generatedAt: earlierToday, coached: false, flags: { [flag]: true } })).toBe(true);
    },
  );

  it('never regenerates over a coach-approved session, even one approved last night', () => {
    expect(shouldRegeneratePlan({ generatedAt: yesterdayEvening, coached: true, flags: { makeUp: true } })).toBe(false);
  });
});
