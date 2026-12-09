import { relativeTime } from '../dateFormat';

const now = new Date(2026, 11, 9, 12, 0);
const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
const MIN = 60_000;

describe('relativeTime', () => {
  it('says "now" for the first minute instead of "0m"', () => {
    expect(relativeTime(ago(30_000), now)).toEqual({ unit: 'justNow' });
  });

  it('buckets minutes, hours and days', () => {
    expect(relativeTime(ago(5 * MIN), now)).toEqual({ unit: 'minutes', count: 5 });
    expect(relativeTime(ago(3 * 60 * MIN), now)).toEqual({ unit: 'hours', count: 3 });
    expect(relativeTime(ago(2 * 24 * 60 * MIN), now)).toEqual({ unit: 'days', count: 2 });
  });

  it('switches to a date after a week, where the feed copy used to say "23d"', () => {
    expect(relativeTime(ago(7 * 24 * 60 * MIN), now)).toEqual({ unit: 'date' });
  });
});
