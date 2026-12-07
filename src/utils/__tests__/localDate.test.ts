import { localDateStr, localMonthStr } from '../localDate';

describe('localDateStr', () => {
  it('files a meal logged at 00:30 local time on the local day, not on yesterday (UTC)', () => {
    // Local midnight-thirty: in Sarajevo this instant is still the previous day in UTC.
    const justAfterMidnight = new Date(2026, 11, 7, 0, 30);
    expect(localDateStr(justAfterMidnight)).toBe('2026-12-07');
  });

  it('zero-pads month and day', () => {
    expect(localDateStr(new Date(2026, 0, 5, 12))).toBe('2026-01-05');
  });
});

describe('localMonthStr', () => {
  it('turns a 0-based JS month into the YYYY-MM the calendar endpoint expects', () => {
    expect(localMonthStr(2026, 0)).toBe('2026-01');
    expect(localMonthStr(2026, 11)).toBe('2026-12');
  });
});
